import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSensitiveContentPromptSection,
  DEFAULT_SAFETY_SETTINGS,
  normalizeSafetySettings,
  SENSITIVE_CONTENT_CATEGORIES,
  SENSITIVE_CONTENT_FAQS,
  SENSITIVE_CONTENT_GUIDE_TOC,
} from './safetySettings.ts';

test('DEFAULT_SAFETY_SETTINGS and normalizeSafetySettings handle valid and invalid inputs', () => {
  assert.equal(DEFAULT_SAFETY_SETTINGS.reduceSensitiveContent, false);
  assert.deepEqual(normalizeSafetySettings(null), {
    reduceSensitiveContent: false,
  });
  assert.deepEqual(
    normalizeSafetySettings({ reduceSensitiveContent: true }),
    { reduceSensitiveContent: true }
  );
  assert.deepEqual(
    normalizeSafetySettings({ reduceSensitiveContent: 'invalid' }),
    { reduceSensitiveContent: false }
  );
});

test('buildSensitiveContentPromptSection outputs extra safeguards only when enabled', () => {
  assert.equal(buildSensitiveContentPromptSection(false), undefined);
  assert.equal(buildSensitiveContentPromptSection(undefined), undefined);

  const activePrompt = buildSensitiveContentPromptSection(true);
  assert.ok(activePrompt);
  assert.match(activePrompt, /Hassas içerikleri azalt/i);
  assert.match(activePrompt, /Grafik şiddet/i);
});

test('Sensitive content Help Center guide defines complete sections and avoids third-party brand leaks', () => {
  assert.deepEqual(
    SENSITIVE_CONTENT_GUIDE_TOC.map((item) => item.id),
    [
      'genel-bakis',
      'sinirlandirilan-kategoriler',
      'ayar-yonetimi',
      'genc-hesaplari-ebeveyn',
      'sss',
    ]
  );
  assert.equal(SENSITIVE_CONTENT_CATEGORIES.length, 4);
  assert.ok(SENSITIVE_CONTENT_FAQS.length >= 4);

  const combined = JSON.stringify({
    toc: SENSITIVE_CONTENT_GUIDE_TOC,
    categories: SENSITIVE_CONTENT_CATEGORIES,
    faqs: SENSITIVE_CONTENT_FAQS,
  });
  assert.doesNotMatch(combined, /ChatGPT|OpenAI/i);
});
