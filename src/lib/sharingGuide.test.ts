import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHARING_GUIDE_FAQS,
  SHARING_GUIDE_TOC,
  SHARING_INCLUSION_SPECS,
} from './sharingGuide.ts';

test('SHARING_GUIDE_TOC defines all 6 Help Center sections', () => {
  assert.equal(SHARING_GUIDE_TOC.length, 6);
  assert.deepEqual(
    SHARING_GUIDE_TOC.map((item) => item.id),
    [
      'genel-bakis',
      'sohbet-paylasimi',
      'zamanlanmis-gorevler',
      'neler-dahil',
      'yonetim-ve-silme',
      'sss',
    ]
  );
});

test('SHARING_INCLUSION_SPECS distinguishes included snapshots from excluded account data', () => {
  assert.equal(SHARING_INCLUSION_SPECS.length, 4);
  const profileSpec = SHARING_INCLUSION_SPECS.find((s) => s.id === 'profile-identity');
  assert.ok(profileSpec);
  assert.equal(profileSpec.isIncluded, false);
});

test('SHARING_GUIDE_FAQS and specs use clean Vexa branding only', () => {
  const combined = JSON.stringify({
    SHARING_GUIDE_TOC,
    SHARING_INCLUSION_SPECS,
    SHARING_GUIDE_FAQS,
  });
  assert.equal(/chatgpt|openai/i.test(combined), false);
});
