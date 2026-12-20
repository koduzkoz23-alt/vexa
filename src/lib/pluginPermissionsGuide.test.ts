import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PERMISSION_GUIDE_FAQS,
  PERMISSION_GUIDE_TOC,
  PERMISSION_OPTION_DETAILS,
} from './pluginPermissionsGuide.ts';

test('PERMISSION_GUIDE_TOC includes all expected Help Center sections', () => {
  const ids = PERMISSION_GUIDE_TOC.map((item) => item.id);
  assert.deepEqual(ids, [
    'genel-bakis',
    'varsayilan-izinler',
    'izin-seceneklerini-anlama',
    'eklenti-bazli-izinler',
    'calisma-alani',
    'sss',
  ]);
});

test('PERMISSION_OPTION_DETAILS documents all 4 tiers and excludes allow_all from default dropdown', () => {
  assert.equal(PERMISSION_OPTION_DETAILS.length, 4);
  const defaultAvailable = PERMISSION_OPTION_DETAILS.filter((item) => item.availableInDefaultMenu);
  assert.equal(defaultAvailable.length, 3);
  assert.deepEqual(
    defaultAvailable.map((item) => item.id),
    ['always_ask', 'read_only', 'allow_low_risk']
  );

  const allowAll = PERMISSION_OPTION_DETAILS.find((item) => item.id === 'allow_all');
  assert.ok(allowAll);
  assert.equal(allowAll.availableInDefaultMenu, false);
});

test('PERMISSION_GUIDE_FAQS and details contain clean Vexa branding with no third-party leaks', () => {
  const serialized = JSON.stringify({
    PERMISSION_GUIDE_TOC,
    PERMISSION_OPTION_DETAILS,
    PERMISSION_GUIDE_FAQS,
  });
  assert.equal(/chatgpt|openai/i.test(serialized), false);
  assert.ok(PERMISSION_GUIDE_FAQS.length >= 3);
});
