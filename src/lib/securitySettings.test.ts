import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CSP_DIRECTIVE_SPECS,
  CSP_FAQS,
  DEFAULT_SECURITY_SIGNIN_SETTINGS,
  LOCKDOWN_FAQS,
  LOCKDOWN_IMPACT_ROWS,
  MCP_CSP_JSON_EXAMPLE,
  SECURITY_GUIDE_SECTIONS,
  SECURITY_GUIDE_TOC,
  YUBIKEY_PARTNER_BUNDLES,
  checkAdvancedSecurityEligibility,
  evaluatePasswordStrength,
  generateAdvancedRecoveryKeys,
  generateBackupCodes,
  generateTotpSecret,
  generateYubiKeyOrderRef,
  hashSecretSync,
  normalizeSecuritySettings,
  validatePinInput,
} from './securitySettings.ts';

test('normalizeSecuritySettings provides 3 default active sessions and clean defaults', () => {
  const normalized = normalizeSecuritySettings(null);
  assert.equal(normalized.sessions.length, 3);
  assert.equal(normalized.sessions[0].isCurrent, true);
  assert.equal(normalized.totpEnabled, false);
  assert.equal(normalized.smsEnabled, false);
  assert.equal(normalized.smsDialCode, '+90');
  assert.equal(normalized.signInConnections.length, 0);
  assert.equal(normalized.advancedSecurityEnrolled, false);
});

test('evaluatePasswordStrength and hashSecretSync validate passwords without plaintext exposure', () => {
  assert.equal(evaluatePasswordStrength('1234').valid, false);
  const strong = evaluatePasswordStrength('Vexa!2026');
  assert.equal(strong.valid, true);
  assert.ok(strong.score >= 3);

  const hashA = hashSecretSync('Vexa!2026');
  const hashB = hashSecretSync('Vexa!2026');
  assert.equal(hashA, hashB);
  assert.notEqual(hashA, 'Vexa!2026');
});

test('validatePinInput enforces 4-8 digits and blocks repeated digits', () => {
  assert.equal(validatePinInput('12').ok, false);
  assert.equal(validatePinInput('1111').ok, false);
  const valid = validatePinInput('482910');
  assert.equal(valid.ok, true);
  assert.equal(valid.value, '482910');
});

test('checkAdvancedSecurityEligibility enforces >=2 keys with cross-device or hardware support', () => {
  const singleLocal = checkAdvancedSecurityEligibility([
    { id: '1', label: 'Local', deviceType: 'platform', syncCrossDevice: false, createdAt: 1, lastUsedAt: 1 },
  ]);
  assert.equal(singleLocal.eligible, false);

  const twoLocalOnly = checkAdvancedSecurityEligibility([
    { id: '1', label: 'Local 1', deviceType: 'platform', syncCrossDevice: false, createdAt: 1, lastUsedAt: 1 },
    { id: '2', label: 'Local 2', deviceType: 'platform', syncCrossDevice: false, createdAt: 1, lastUsedAt: 1 },
  ]);
  assert.equal(twoLocalOnly.hasMinimumTwoKeys, true);
  assert.equal(twoLocalOnly.hasCrossDeviceOrHardware, false);
  assert.equal(twoLocalOnly.eligible, false);

  const validMix = checkAdvancedSecurityEligibility([
    { id: '1', label: 'iCloud Passkey', deviceType: 'platform', syncCrossDevice: true, createdAt: 1, lastUsedAt: 1 },
    { id: '2', label: 'YubiKey 5C', deviceType: 'hardware', syncCrossDevice: false, createdAt: 1, lastUsedAt: 1 },
  ]);
  assert.equal(validMix.eligible, true);
});

test('Security Help Center docs cover Lockdown Mode and MCP CSP specs completely', () => {
  assert.equal(SECURITY_GUIDE_TOC['kisitlama-modu'].length, 5);
  assert.equal(SECURITY_GUIDE_TOC['csp-zorunlulugu'].length, 5);
  assert.ok(LOCKDOWN_IMPACT_ROWS.length >= 6);
  assert.ok(CSP_DIRECTIVE_SPECS.some((spec) => spec.field === 'connectDomains'));
  assert.ok(CSP_DIRECTIVE_SPECS.some((spec) => spec.field === 'resourceDomains'));
  assert.ok(CSP_DIRECTIVE_SPECS.some((spec) => spec.field === 'frameDomains'));
  assert.ok(LOCKDOWN_FAQS.length >= 3);
  assert.ok(CSP_FAQS.length >= 3);

  const parsedExample = JSON.parse(MCP_CSP_JSON_EXAMPLE) as {
    contents: Array<{ _meta: { ui: { csp: Record<string, string[]> } } }>;
  };
  assert.ok(Array.isArray(parsedExample.contents[0]._meta.ui.csp.connectDomains));
  assert.ok(Array.isArray(parsedExample.contents[0]._meta.ui.csp.resourceDomains));
});

test('YubiKey partner bundles include dual pack, valid pricing, and branded order references', () => {
  assert.equal(YUBIKEY_PARTNER_BUNDLES.length, 3);
  const dual = YUBIKEY_PARTNER_BUNDLES[0];
  assert.equal(dual.id, 'vexa-dual-pack');
  assert.ok(dual.partnerPriceTry < dual.regularPriceTry);
  assert.equal(dual.passkeyOnlyProfile, true);

  const ref = generateYubiKeyOrderRef();
  assert.match(ref, /^VX-YK-[A-Z2-9]{6}$/);
});

test('TOTP secret, backup codes, advanced recovery keys, and Help Center sections avoid third-party brand leaks', () => {
  const secret = generateTotpSecret();
  assert.match(secret, /^[A-Z2-7]{4}( [A-Z2-7]{4}){3}$/);

  const codes = generateBackupCodes();
  assert.equal(codes.length, 6);
  for (const code of codes) {
    assert.match(code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  }

  const recoveryKeys = generateAdvancedRecoveryKeys();
  assert.equal(recoveryKeys.length, 2);
  for (const rk of recoveryKeys) {
    assert.match(rk, /^KZRK(-[A-Z2-9]{4}){4}$/);
  }

  const serialized = JSON.stringify({
    DEFAULT_SECURITY_SIGNIN_SETTINGS,
    SECURITY_GUIDE_SECTIONS,
    SECURITY_GUIDE_TOC,
    LOCKDOWN_IMPACT_ROWS,
    LOCKDOWN_FAQS,
    CSP_DIRECTIVE_SPECS,
    CSP_FAQS,
    MCP_CSP_JSON_EXAMPLE,
    YUBIKEY_PARTNER_BUNDLES,
  });
  assert.equal(/chatgpt|openai|codex/i.test(serialized), false);
});

