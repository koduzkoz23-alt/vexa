import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VOICE_SETTINGS,
  VOICE_DICTIONARY_MAX_CHARS,
  VOICE_DICTIONARY_MAX_TERMS,
  VOICE_LANGUAGES,
  VOICE_LANGUAGE_OPTIONS,
  VOICE_PROFILES,
  VOICE_PROFILE_GROUPS,
  addVoiceDictionaryTerm,
  applyVoiceDictionaryCorrections,
  filterVoiceDictionaryTerms,
  formatShortcutFromKeyEvent,
  getVoiceProfileById,
  matchesDictationShortcut,
  normalizeVoiceSettings,
  removeVoiceDictionaryTerm,
  resolveSpeechRecognitionLang,
} from './voiceSettings.ts';

test('normalizeVoiceSettings preserves defaults, handles shortcuts, and rejects invalid values', () => {
  const normalized = normalizeVoiceSettings({
    voiceId: 'bubbie',
    language: 'tr-TR',
    dictationEnabled: false,
    dictateInAppMode: 'shortcut',
    dictationShortcut: 'Ctrl+Shift+D',
    alwaysShowLiveTranscript: true,
    dictionaryTerms: [
      { id: '1', term: '  Vexa  ', createdAt: 100 },
      { id: '2', term: '   ', createdAt: 200 },
    ],
  });

  assert.equal(normalized.voiceId, 'bubbie');
  assert.equal(normalized.language, 'tr-TR');
  assert.equal(normalized.dictationEnabled, false);
  assert.equal(normalized.dictateInAppMode, 'shortcut');
  assert.equal(normalized.dictationShortcut, 'Ctrl+Shift+D');
  assert.equal(normalized.alwaysShowLiveTranscript, true);
  assert.equal(normalized.dictionaryTerms.length, 1);
  assert.equal(normalized.dictionaryTerms[0].term, 'Vexa');

  // Shortcut mode without shortcut falls back cleanly to off
  const noShortcut = normalizeVoiceSettings({
    dictateInAppMode: 'shortcut',
    dictationShortcut: null,
  });
  assert.equal(noShortcut.dictateInAppMode, 'off');
  assert.equal(noShortcut.dictationShortcut, null);
});

test('grouped voice profiles and full language catalog match design and avoid brand leaks', () => {
  assert.equal(DEFAULT_VOICE_SETTINGS.voiceId, 'maple');
  assert.equal(DEFAULT_VOICE_SETTINGS.language, 'auto');
  assert.equal(DEFAULT_VOICE_SETTINGS.dictationEnabled, true);
  assert.equal(DEFAULT_VOICE_SETTINGS.dictateInAppMode, 'off');
  assert.equal(DEFAULT_VOICE_SETTINGS.dictationShortcut, null);
  assert.equal(DEFAULT_VOICE_SETTINGS.alwaysShowLiveTranscript, false);

  assert.equal(getVoiceProfileById('maple').name, 'Maple');
  assert.equal(getVoiceProfileById('rindo').name, 'Rindō');
  assert.equal(VOICE_PROFILE_GROUPS.length, 10);
  assert.equal(VOICE_PROFILES.length, 26);

  assert.equal(VOICE_LANGUAGE_OPTIONS[0].label, 'Otomatik algıla');
  assert.ok(VOICE_LANGUAGES.length >= 70);
  assert.equal(VOICE_LANGUAGES[VOICE_LANGUAGES.length - 1].label, 'Yunanca');
  assert.equal(resolveSpeechRecognitionLang('auto'), 'tr-TR');
  assert.equal(resolveSpeechRecognitionLang('zh-HK'), 'zh-HK');
  assert.equal(resolveSpeechRecognitionLang('ja-JP'), 'ja-JP');

  const serialized = JSON.stringify({
    VOICE_PROFILE_GROUPS,
    VOICE_LANGUAGES,
  });
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
});

test('dictionary enforces 30-term capacity, 50-char cap, Turkish search, and corrections', () => {
  let state = DEFAULT_VOICE_SETTINGS;
  state = addVoiceDictionaryTerm(state, '  Vexa  ');
  state = addVoiceDictionaryTerm(state, 'vexa');
  assert.equal(state.dictionaryTerms.length, 1);

  const longInput = 'a'.repeat(80);
  state = addVoiceDictionaryTerm(state, longInput);
  assert.equal(state.dictionaryTerms[0].term.length, VOICE_DICTIONARY_MAX_CHARS);

  state = addVoiceDictionaryTerm(state, 'Schwarzschild yarıçapı');
  assert.equal(state.dictionaryTerms.length, 3);

  const filtered = filterVoiceDictionaryTerms(state.dictionaryTerms, 'schwarz');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].term, 'Schwarzschild yarıçapı');

  const corrected = applyVoiceDictionaryCorrections(
    'bugün vexa ile schwarzschild yarıçapı üzerine konuştuk',
    state.dictionaryTerms
  );
  assert.equal(
    corrected,
    'bugün Vexa ile Schwarzschild yarıçapı üzerine konuştuk'
  );

  // Fill up to cap (30)
  for (let i = 0; i < 40; i++) {
    state = addVoiceDictionaryTerm(state, `Terim-${i}`);
  }
  assert.equal(state.dictionaryTerms.length, VOICE_DICTIONARY_MAX_TERMS);

  const removed = removeVoiceDictionaryTerm(state, state.dictionaryTerms[0].id);
  assert.equal(removed.dictionaryTerms.length, VOICE_DICTIONARY_MAX_TERMS - 1);
});

test('dictation shortcut formatter and matcher handle modifiers and function keys', () => {
  assert.equal(
    formatShortcutFromKeyEvent({
      key: 'Control',
      ctrlKey: true,
      metaKey: false,
      altKey: false,
      shiftKey: false,
    }),
    null
  );

  const combo = formatShortcutFromKeyEvent({
    key: 'd',
    ctrlKey: true,
    metaKey: false,
    altKey: false,
    shiftKey: true,
  });
  assert.equal(combo, 'Ctrl+Shift+D');
  assert.equal(
    matchesDictationShortcut(
      { key: 'D', ctrlKey: true, metaKey: false, altKey: false, shiftKey: true },
      combo
    ),
    true
  );

  const fnKey = formatShortcutFromKeyEvent({
    key: 'F8',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
  });
  assert.equal(fnKey, 'F8');
});
