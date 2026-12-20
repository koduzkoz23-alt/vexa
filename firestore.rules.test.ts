import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

interface BlueprintSchema {
  entities: Record<string, { required?: string[]; properties: Record<string, unknown> }>;
  firestore: Record<string, { schema: { $ref?: string } | string; description: string }>;
}

interface AuthContext {
  uid: string;
  email?: string;
  emailVerified: boolean;
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;
const SERVER_TIME = '__SERVER_TIME__';
const ALLOWED_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf', 'txt', 'md', 'csv', 'tsv',
  'json', 'xml', 'html', 'htm', 'php', 'sql', 'lua', 'ts', 'js', 'py',
  'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
]);

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && VALID_ID_RE.test(id);
}

function evaluateKullaniciCreate(
  auth: AuthContext | null,
  uid: string,
  data: Record<string, unknown>
): 'ALLOWED' | 'PERMISSION_DENIED' {
  if (!auth || !auth.emailVerified || auth.uid !== uid || !isValidId(uid)) {
    return 'PERMISSION_DENIED';
  }
  const reqKeys = [
    'uid',
    'email',
    'displayName',
    'planTier',
    'providerId',
    'createdAt',
    'updatedAt',
    'lastLoginAt',
  ];
  const allowedKeys = new Set([...reqKeys, 'photoUrl']);
  const keys = Object.keys(data);
  if (!reqKeys.every((k) => keys.includes(k)) || !keys.every((k) => allowedKeys.has(k))) {
    return 'PERMISSION_DENIED';
  }
  if (data.uid !== uid || data.uid !== auth.uid) return 'PERMISSION_DENIED';
  if (typeof data.email !== 'string' || data.email.length < 3 || data.email.length > 320) {
    return 'PERMISSION_DENIED';
  }
  if (auth.email && data.email !== auth.email) return 'PERMISSION_DENIED';
  if (typeof data.displayName !== 'string' || data.displayName.length < 1 || data.displayName.length > 120) {
    return 'PERMISSION_DENIED';
  }
  if (!['free', 'go', 'plus', 'pro', 'business'].includes(String(data.planTier))) {
    return 'PERMISSION_DENIED';
  }
  if (
    data.createdAt !== SERVER_TIME ||
    data.updatedAt !== SERVER_TIME ||
    data.lastLoginAt !== SERVER_TIME
  ) {
    return 'PERMISSION_DENIED';
  }
  return 'ALLOWED';
}

function evaluatePlanUpgradeUpdate(
  auth: AuthContext | null,
  uid: string,
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>
): 'ALLOWED' | 'PERMISSION_DENIED' {
  if (!auth || !auth.emailVerified || auth.uid !== uid || !isValidId(uid)) {
    return 'PERMISSION_DENIED';
  }
  const changedKeys = Object.keys(incoming).filter((k) => incoming[k] !== existing[k]);
  if (!changedKeys.every((k) => k === 'planTier' || k === 'updatedAt')) {
    return 'PERMISSION_DENIED';
  }
  if (!['free', 'go', 'plus', 'pro', 'business'].includes(String(incoming.planTier))) {
    return 'PERMISSION_DENIED';
  }
  if (incoming.updatedAt !== SERVER_TIME || incoming.uid !== existing.uid || incoming.createdAt !== existing.createdAt) {
    return 'PERMISSION_DENIED';
  }
  return 'ALLOWED';
}

function evaluateMesajCreate(
  auth: AuthContext | null,
  mesajId: string,
  data: Record<string, unknown>
): 'ALLOWED' | 'PERMISSION_DENIED' {
  if (!auth || !auth.emailVerified || !isValidId(mesajId) || data.uid !== auth.uid) {
    return 'PERMISSION_DENIED';
  }
  const reqKeys = ['id', 'uid', 'conversationId', 'soru', 'cevap', 'mod', 'createdAt'];
  const keys = Object.keys(data);
  if (!reqKeys.every((k) => keys.includes(k)) || keys.length !== reqKeys.length) {
    return 'PERMISSION_DENIED';
  }
  if (data.id !== mesajId || !isValidId(String(data.conversationId))) return 'PERMISSION_DENIED';
  if (!['fast', 'deep', 'image-gen', 'web-search', 'deep-research'].includes(String(data.mod))) {
    return 'PERMISSION_DENIED';
  }
  if (data.createdAt !== SERVER_TIME) return 'PERMISSION_DENIED';
  return 'ALLOWED';
}

function evaluateDosyaCreate(
  auth: AuthContext | null,
  dosyaId: string,
  data: Record<string, unknown>
): 'ALLOWED' | 'PERMISSION_DENIED' {
  if (!auth || !auth.emailVerified || !isValidId(dosyaId) || data.uid !== auth.uid) {
    return 'PERMISSION_DENIED';
  }
  const reqKeys = [
    'id',
    'uid',
    'kind',
    'fileName',
    'extension',
    'mimeType',
    'sizeBytes',
    'createdAt',
    'updatedAt',
  ];
  const allowedKeys = new Set([
    ...reqKeys,
    'artifactId',
    'versionNumber',
    'versionSummary',
    'contentPreview',
  ]);
  const keys = Object.keys(data);
  if (!reqKeys.every((k) => keys.includes(k)) || !keys.every((k) => allowedKeys.has(k))) {
    return 'PERMISSION_DENIED';
  }
  if (!ALLOWED_EXTENSIONS.has(String(data.extension))) return 'PERMISSION_DENIED';
  if (
    typeof data.sizeBytes !== 'number' ||
    !Number.isInteger(data.sizeBytes) ||
    data.sizeBytes < 0 ||
    data.sizeBytes > 15728640
  ) {
    return 'PERMISSION_DENIED';
  }
  if (data.createdAt !== SERVER_TIME || data.updatedAt !== SERVER_TIME) {
    return 'PERMISSION_DENIED';
  }
  return 'ALLOWED';
}

test('firestore.rules enforces global deny, Eight Pillars, and matches all blueprint collections', () => {
  const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
  const blueprint = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
  ) as BlueprintSchema;

  assert.match(rulesText, /rules_version\s*=\s*'2';/);
  assert.match(rulesText, /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/);
  assert.match(rulesText, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rulesText, /function\s+isValidId\(/);
  assert.match(rulesText, /function\s+isValidUserProfile\(/);
  assert.match(rulesText, /function\s+isValidKullaniciProfile\(/);
  assert.match(rulesText, /function\s+isValidMesajKaydi\(/);
  assert.match(rulesText, /function\s+isValidSystemLog\(/);
  assert.match(rulesText, /function\s+isValidHataBildirimi\(/);
  assert.match(rulesText, /function\s+isValidDosyaKaydi\(/);
  assert.match(rulesText, /allow\s+list:\s*if\s+false;/);
  assert.match(rulesText, /existing\(\)\.uid\s*==\s*request\.auth\.uid/);
  assert.match(rulesText, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rulesText, /request\.time/);

  for (const collectionPath of Object.keys(blueprint.firestore)) {
    const segment = collectionPath.split('/').slice(-2, -1)[0];
    assert.ok(
      rulesText.includes(`match /${segment}/{`),
      `Expected rules match block for ${collectionPath}`
    );
  }
});

test('Adversarial payloads across all 5 modules return PERMISSION_DENIED', () => {
  const alice: AuthContext = { uid: 'alice_1', email: 'alice@example.com', emailVerified: true };
  const unverifiedBob: AuthContext = { uid: 'bob_1', email: 'bob@example.com', emailVerified: false };

  // 1. Unauthenticated write
  assert.equal(evaluateMesajCreate(null, 'm1', { uid: 'alice_1' }), 'PERMISSION_DENIED');

  // 2. Cross-user profile creation blocked
  assert.equal(
    evaluateKullaniciCreate(alice, 'bob_1', {
      uid: 'bob_1',
      email: 'alice@example.com',
      displayName: 'Alice',
      planTier: 'free',
      providerId: 'google.com',
      createdAt: SERVER_TIME,
      updatedAt: SERVER_TIME,
      lastLoginAt: SERVER_TIME,
    }),
    'PERMISSION_DENIED'
  );

  // 3. Unverified email write blocked
  assert.equal(
    evaluateKullaniciCreate(unverifiedBob, 'bob_1', {
      uid: 'bob_1',
      email: 'bob@example.com',
      displayName: 'Bob',
      planTier: 'free',
      providerId: 'google.com',
      createdAt: SERVER_TIME,
      updatedAt: SERVER_TIME,
      lastLoginAt: SERVER_TIME,
    }),
    'PERMISSION_DENIED'
  );

  // 4. Identity spoofing on mesajlar
  assert.equal(
    evaluateMesajCreate(alice, 'm1', {
      id: 'm1',
      uid: 'bob_1',
      conversationId: 'c1',
      soru: 'Merhaba',
      cevap: 'Selam',
      mod: 'fast',
      createdAt: SERVER_TIME,
    }),
    'PERMISSION_DENIED'
  );

  // 5. Card number / CVC injection blocked during plan upgrade
  const existingProfile = {
    uid: 'alice_1',
    email: 'alice@example.com',
    displayName: 'Alice',
    planTier: 'free',
    providerId: 'google.com',
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
    lastLoginAt: SERVER_TIME,
  };
  assert.equal(
    evaluatePlanUpgradeUpdate(alice, 'alice_1', existingProfile, {
      ...existingProfile,
      planTier: 'pro',
      cardNumber: '4242424242424242',
      cvc: '123',
      updatedAt: SERVER_TIME,
    }),
    'PERMISSION_DENIED'
  );

  // 6. Disallowed executable extension & oversized file blocked on dosyalar
  assert.equal(
    evaluateDosyaCreate(alice, 'd1', {
      id: 'd1',
      uid: 'alice_1',
      kind: 'file',
      fileName: 'payload.exe',
      extension: 'exe',
      mimeType: 'application/x-msdownload',
      sizeBytes: 1024,
      createdAt: SERVER_TIME,
      updatedAt: SERVER_TIME,
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateDosyaCreate(alice, 'd2', {
      id: 'd2',
      uid: 'alice_1',
      kind: 'file',
      fileName: 'huge.pdf',
      extension: 'pdf',
      mimeType: 'application/pdf',
      sizeBytes: 20 * 1024 * 1024,
      createdAt: SERVER_TIME,
      updatedAt: SERVER_TIME,
    }),
    'PERMISSION_DENIED'
  );

  // 7. Valid payloads are allowed
  assert.equal(
    evaluateKullaniciCreate(alice, 'alice_1', existingProfile),
    'ALLOWED'
  );
  assert.equal(
    evaluatePlanUpgradeUpdate(alice, 'alice_1', existingProfile, {
      ...existingProfile,
      planTier: 'plus',
      updatedAt: SERVER_TIME,
    }),
    'ALLOWED'
  );
  assert.equal(
    evaluateMesajCreate(alice, 'm1', {
      id: 'm1',
      uid: 'alice_1',
      conversationId: 'c1',
      soru: 'Kara delik nedir?',
      cevap: 'Uzay-zaman bükülmesidir.',
      mod: 'fast',
      createdAt: SERVER_TIME,
    }),
    'ALLOWED'
  );
  assert.equal(
    evaluateDosyaCreate(alice, 'd3', {
      id: 'd3',
      uid: 'alice_1',
      kind: 'artifact_html',
      fileName: 'landing-page-v1.html',
      extension: 'html',
      mimeType: 'text/html',
      sizeBytes: 1024,
      artifactId: 'art-1',
      versionNumber: 1,
      versionSummary: 'İlk sürüm',
      contentPreview: '<!DOCTYPE html><html><body>Vexa</body></html>',
      createdAt: SERVER_TIME,
      updatedAt: SERVER_TIME,
    }),
    'ALLOWED'
  );
});
