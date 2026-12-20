import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_LANGUAGE_OPTIONS,
  DEFAULT_GENERAL_SETTINGS,
  filterAppLanguages,
  getAppLanguageOption,
  normalizeGeneralSettings,
  resolveEffectiveAppLangTag,
  shouldElevateReasoningLevel,
} from './generalSettings.ts';

test('general settings defaults, language catalog, and brand cleanliness hold', () => {
  assert.equal(DEFAULT_GENERAL_SETTINGS.appLanguage, 'auto');
  assert.equal(DEFAULT_GENERAL_SETTINGS.higherReasoningEnabled, true);
  assert.ok(APP_LANGUAGE_OPTIONS.length >= 45);
  assert.equal(APP_LANGUAGE_OPTIONS[0].code, 'auto');
  assert.equal(APP_LANGUAGE_OPTIONS[0].label, 'Otomatik algıla');

  const serialized = JSON.stringify(APP_LANGUAGE_OPTIONS);
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
});

test('normalizeGeneralSettings and filterAppLanguages handle Turkish and native queries', () => {
  const normalized = normalizeGeneralSettings({
    appLanguage: 'de-DE',
    higherReasoningEnabled: false,
  });
  assert.equal(normalized.appLanguage, 'de-DE');
  assert.equal(normalized.higherReasoningEnabled, false);
  assert.equal(getAppLanguageOption('de-DE').label, 'Deutsch');
  assert.equal(resolveEffectiveAppLangTag('de-DE'), 'de-DE');

  const fallback = normalizeGeneralSettings({
    appLanguage: 'invalid-lang',
    higherReasoningEnabled: 'yes',
  });
  assert.deepEqual(fallback, DEFAULT_GENERAL_SETTINGS);

  const germanMatches = filterAppLanguages('Almanca');
  assert.equal(germanMatches.some((l) => l.code === 'de-DE'), true);

  const croatianMatches = filterAppLanguages('hrvatski');
  assert.equal(croatianMatches.some((l) => l.code === 'hr-HR'), true);
});

test('shouldElevateReasoningLevel upgrades complex fast prompts only when higherReasoningEnabled is on', () => {
  assert.equal(
    shouldElevateReasoningLevel({
      thinkingMode: 'deep',
      higherReasoningEnabled: false,
      queryText: 'merhaba',
    }),
    'high'
  );

  assert.equal(
    shouldElevateReasoningLevel({
      thinkingMode: 'fast',
      higherReasoningEnabled: true,
      queryText: 'Kuantum dolanıklık ile klasik korelasyon arasındaki farkı karşılaştır.',
    }),
    'high'
  );

  assert.equal(
    shouldElevateReasoningLevel({
      thinkingMode: 'fast',
      higherReasoningEnabled: false,
      queryText: 'Kuantum dolanıklık ile klasik korelasyon arasındaki farkı karşılaştır.',
    }),
    'low'
  );

  assert.equal(
    shouldElevateReasoningLevel({
      thinkingMode: 'fast',
      higherReasoningEnabled: true,
      queryText: 'Merhaba',
    }),
    'low'
  );
});
