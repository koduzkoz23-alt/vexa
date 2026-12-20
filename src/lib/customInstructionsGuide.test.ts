import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CUSTOM_INSTRUCTIONS_GUIDE_FAQS,
  CUSTOM_INSTRUCTIONS_GUIDE_TOC,
  CUSTOM_INSTRUCTION_EXAMPLE_CARDS,
  CUSTOM_INSTRUCTION_FIELD_SPECS,
} from './customInstructionsGuide.ts';

test('CUSTOM_INSTRUCTIONS_GUIDE_TOC defines all 7 Help Center sections', () => {
  assert.equal(CUSTOM_INSTRUCTIONS_GUIDE_TOC.length, 7);
  assert.deepEqual(
    CUSTOM_INSTRUCTIONS_GUIDE_TOC.map((i) => i.id),
    [
      'genel-bakis',
      'nasil-eklenir',
      'alan-rehberi',
      'ornekler',
      'kapsam-ve-oncelik',
      'gizlilik-ve-silme',
      'sss',
    ]
  );
});

test('CUSTOM_INSTRUCTION_FIELD_SPECS documents all 4 form fields cleanly', () => {
  assert.deepEqual(
    CUSTOM_INSTRUCTION_FIELD_SPECS.map((f) => f.id),
    ['response-style', 'nickname', 'occupation', 'about-user']
  );
});

test('CUSTOM_INSTRUCTION_EXAMPLE_CARDS provides multi-domain examples', () => {
  assert.ok(CUSTOM_INSTRUCTION_EXAMPLE_CARDS.length >= 4);
  for (const card of CUSTOM_INSTRUCTION_EXAMPLE_CARDS) {
    assert.ok(card.role.length > 0);
    assert.ok(card.aboutSnippet.length > 0);
    assert.ok(card.responseSnippet.length > 0);
    assert.ok(card.effect.length > 0);
  }
});

test('CUSTOM_INSTRUCTIONS_GUIDE_FAQS and guide text contain zero third-party brand leaks', () => {
  assert.ok(CUSTOM_INSTRUCTIONS_GUIDE_FAQS.length >= 6);
  const serialized = JSON.stringify({
    CUSTOM_INSTRUCTIONS_GUIDE_TOC,
    CUSTOM_INSTRUCTION_FIELD_SPECS,
    CUSTOM_INSTRUCTION_EXAMPLE_CARDS,
    CUSTOM_INSTRUCTIONS_GUIDE_FAQS,
  });
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI|Bing/i);
  assert.match(serialized, /Vexa/);
});
