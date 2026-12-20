import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AGE_GROUP_LABELS,
  DEFAULT_ACCOUNT_PROFILE,
  PLAN_TIER_DISPLAY,
  deriveUsernameFromIdentity,
  normalizeUsernameInput,
  resolveEffectiveAccountDetails,
  validateAccountEmail,
  validateBuilderProfile,
  validateFullName,
  validateUsername,
} from './accountSettings.ts';

test('validateFullName trims spaces and enforces length bounds', () => {
  assert.equal(validateFullName('A').ok, false);
  const valid = validateFullName('  Ayşe   Yılmaz  ');
  assert.equal(valid.ok, true);
  assert.equal(valid.value, 'Ayşe Yılmaz');
});

test('validateUsername enforces lowercase alphanumeric and underscore handle rules', () => {
  assert.equal(validateUsername('@ab').ok, false);
  assert.equal(validateUsername('gecersiz-ad!').ok, false);
  const ok = validateUsername('@Vexa_User23');
  assert.equal(ok.ok, true);
  assert.equal(ok.value, 'vexa_user23');
  assert.equal(normalizeUsernameInput('@Test-Name!99'), 'testname99');
});

test('validateAccountEmail checks email format', () => {
  assert.equal(validateAccountEmail('').ok, false);
  assert.equal(validateAccountEmail('hatali@alan').ok, false);
  const ok = validateAccountEmail('  Kullanici@Vexa.ai ');
  assert.equal(ok.ok, true);
  assert.equal(ok.value, 'kullanici@vexa.ai');
});

test('validateBuilderProfile strips protocol and validates domain', () => {
  const bad = validateBuilderProfile('K', 'invalid');
  assert.equal(bad.ok, false);

  const ok = validateBuilderProfile('Vexa Yazar', 'https://vexa.ai/');
  assert.equal(ok.ok, true);
  assert.equal(ok.name, 'Vexa Yazar');
  assert.equal(ok.website, 'vexa.ai');
});

test('resolveEffectiveAccountDetails prioritizes explicit user overrides over cloud defaults', () => {
  const fromCloud = resolveEffectiveAccountDetails(DEFAULT_ACCOUNT_PROFILE, {
    displayName: 'Deniz Kaya',
    email: 'deniz.kaya@example.com',
  });
  assert.equal(fromCloud.fullName, 'Deniz Kaya');
  assert.equal(fromCloud.email, 'deniz.kaya@example.com');
  assert.equal(fromCloud.username, 'denizkaya');
  assert.equal(fromCloud.builderName, 'Deniz Kaya');

  const overridden = resolveEffectiveAccountDetails(
    {
      ...DEFAULT_ACCOUNT_PROFILE,
      fullName: 'Özel İsim',
      customNameSet: true,
      username: 'ozel_isim',
      customUsernameSet: true,
      builderName: 'Stüdyo Vexa',
      customBuilderNameSet: true,
    },
    {
      displayName: 'Deniz Kaya',
      email: 'deniz.kaya@example.com',
    }
  );
  assert.equal(overridden.fullName, 'Özel İsim');
  assert.equal(overridden.username, 'ozel_isim');
  assert.equal(overridden.builderName, 'Stüdyo Vexa');
});

test('deriveUsernameFromIdentity and labels contain no third-party brands', () => {
  assert.equal(deriveUsernameFromIdentity('ali.veli@gmail.com'), 'aliveli');
  assert.equal(AGE_GROUP_LABELS.adult, '18 yaş ve üzeri');
  assert.equal(PLAN_TIER_DISPLAY.free, 'Free');
  const serialized = JSON.stringify({
    DEFAULT_ACCOUNT_PROFILE,
    AGE_GROUP_LABELS,
    PLAN_TIER_DISPLAY,
  });
  assert.equal(/chatgpt|openai/i.test(serialized), false);
});
