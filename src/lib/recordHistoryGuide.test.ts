import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RECORD_HISTORY_EXAMPLE_COMPARE,
  RECORD_HISTORY_GUIDE_FAQS,
  RECORD_HISTORY_GUIDE_TOC,
  RECORD_HISTORY_LAYER_COMPARISON,
  RECORD_HISTORY_PRECEDENCE_LEVELS,
  RECORD_HISTORY_PRIVACY_RULES,
  RECORD_HISTORY_WORKFLOW_STEPS,
} from './recordHistoryGuide.ts';

test('recordHistoryGuide exposes complete Help Center sections and zero third-party brand leaks', () => {
  assert.equal(RECORD_HISTORY_GUIDE_TOC.length, 6);
  assert.deepEqual(
    RECORD_HISTORY_GUIDE_TOC.map((item) => item.id),
    [
      'genel-bakis',
      'nasil-calisir',
      'ozel-talimatlar-iliskisi',
      'kapsam-ve-oncelik',
      'gizlilik-ve-kontrol',
      'sss',
    ]
  );

  assert.equal(RECORD_HISTORY_WORKFLOW_STEPS.length, 4);
  assert.equal(RECORD_HISTORY_LAYER_COMPARISON.length, 3);
  assert.equal(RECORD_HISTORY_PRECEDENCE_LEVELS.length, 3);
  assert.equal(RECORD_HISTORY_PRIVACY_RULES.length, 4);
  assert.ok(RECORD_HISTORY_GUIDE_FAQS.length >= 5);

  const combinedText = JSON.stringify({
    RECORD_HISTORY_GUIDE_TOC,
    RECORD_HISTORY_WORKFLOW_STEPS,
    RECORD_HISTORY_EXAMPLE_COMPARE,
    RECORD_HISTORY_LAYER_COMPARISON,
    RECORD_HISTORY_PRECEDENCE_LEVELS,
    RECORD_HISTORY_PRIVACY_RULES,
    RECORD_HISTORY_GUIDE_FAQS,
  });

  assert.doesNotMatch(combinedText, /ChatGPT|OpenAI/i);
  assert.match(combinedText, /Vexa/);
  assert.match(combinedText, /kayıt döküm/i);
  assert.match(combinedText, /Özel talimatlar/i);
});
