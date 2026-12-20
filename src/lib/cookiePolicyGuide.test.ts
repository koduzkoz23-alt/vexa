import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COOKIE_CATEGORY_SPECS,
  COOKIE_POLICY_FAQS,
  COOKIE_POLICY_TOC,
} from './cookiePolicyGuide.ts';

test('COOKIE_POLICY_TOC contains all 5 core policy sections', () => {
  assert.deepEqual(
    COOKIE_POLICY_TOC.map((item) => item.id),
    [
      'genel-bakis',
      'cerez-turleri',
      'cerez-kategorileri',
      'tercihleri-yonetme',
      'guncellemeler',
    ]
  );
});

test('COOKIE_CATEGORY_SPECS matches all 4 cookie preference toggles', () => {
  assert.equal(COOKIE_CATEGORY_SPECS.length, 4);
  const necessary = COOKIE_CATEGORY_SPECS.find((c) => c.id === 'strictly_necessary');
  assert.ok(necessary);
  assert.equal(necessary.canDisable, false);

  const optional = COOKIE_CATEGORY_SPECS.filter((c) => c.canDisable);
  assert.equal(optional.length, 3);
});

test('COOKIE_POLICY_FAQS and specs use clean Vexa branding only', () => {
  const serialized = JSON.stringify({
    COOKIE_POLICY_TOC,
    COOKIE_CATEGORY_SPECS,
    COOKIE_POLICY_FAQS,
  });
  assert.equal(/chatgpt|openai/i.test(serialized), false);
  assert.ok(COOKIE_POLICY_FAQS.length >= 3);
});
