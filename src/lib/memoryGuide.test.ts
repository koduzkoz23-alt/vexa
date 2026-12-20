import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MEMORY_GUIDE_FAQS,
  MEMORY_GUIDE_TOC,
  MEMORY_LAYER_COMPARISON,
  MEMORY_PERSONALIZATION_SCOPES,
  MEMORY_RETENTION_SPECS,
} from './memoryGuide.ts';

test('MEMORY_GUIDE_TOC includes all expected Help Center sections including bellegi-etkinlestirme', () => {
  assert.equal(MEMORY_GUIDE_TOC.length, 7);
  assert.deepEqual(
    MEMORY_GUIDE_TOC.map((item) => item.id),
    [
      'genel-bakis',
      'bellegi-etkinlestirme',
      'nasil-calisir',
      'kontrol-ve-yonetim',
      'silme-ve-gizlilik',
      'ozel-talimatlar-farki',
      'sss',
    ]
  );
});

test('MEMORY_PERSONALIZATION_SCOPES covers chats, files, and connected apps', () => {
  assert.deepEqual(
    MEMORY_PERSONALIZATION_SCOPES.map((s) => s.id),
    ['chats', 'files', 'apps']
  );
});

test('MEMORY_LAYER_COMPARISON and MEMORY_RETENTION_SPECS distinguish retention behaviors', () => {
  assert.equal(MEMORY_LAYER_COMPARISON.length, 3);
  assert.equal(MEMORY_RETENTION_SPECS.length, 4);
  assert.equal(
    MEMORY_RETENTION_SPECS.some((spec) => spec.keepsMemory === true) &&
      MEMORY_RETENTION_SPECS.some((spec) => spec.keepsMemory === false),
    true
  );
});

test('MEMORY_GUIDE_FAQS and guide text contain zero third-party brand leaks', () => {
  assert.ok(MEMORY_GUIDE_FAQS.length >= 5);
  const serialized = JSON.stringify({
    MEMORY_GUIDE_TOC,
    MEMORY_PERSONALIZATION_SCOPES,
    MEMORY_LAYER_COMPARISON,
    MEMORY_RETENTION_SPECS,
    MEMORY_GUIDE_FAQS,
  });
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI|Bing/i);
  assert.match(serialized, /Vexa/);
});
