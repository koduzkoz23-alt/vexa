import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCENT_OPTIONS,
  ALL_THEME_PRESETS,
  DEFAULT_APPEARANCE_SETTINGS,
  applyThemePresetToSettings,
  normalizeAppearanceSettings,
  normalizeHexColor,
  parseImportedThemeJson,
  resolveAccentColor,
  serializeThemeConfig,
  toggleSeparateLightDark,
  updateActivePalette,
} from './appearanceSettings.ts';

test('appearance defaults, theme presets, and accents avoid brand leaks cleanly', () => {
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.themeId, 'vexa');
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.accentPreset, 'default');
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.backgroundColor, '#000000');
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.foregroundColor, '#EDEDED');
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.uiFontSize, 14);
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.codeFontSize, 12);
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.reduceMotion, 'system');
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.separateLightDark, false);
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.contrast, 60);
  assert.equal(DEFAULT_APPEARANCE_SETTINGS.diffMarkers, 'color');

  assert.equal(ACCENT_OPTIONS.length, 9);
  assert.equal(ACCENT_OPTIONS[0].label, 'Varsayılan');
  assert.equal(ACCENT_OPTIONS[ACCENT_OPTIONS.length - 1].label, 'Özel');
  assert.ok(ALL_THEME_PRESETS.length >= 9);

  const serialized = JSON.stringify({ ALL_THEME_PRESETS, ACCENT_OPTIONS });
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
});

test('normalizeAppearanceSettings clamps font sizes, contrast, and hex colors safely', () => {
  const normalized = normalizeAppearanceSettings({
    colorMode: 'light',
    themeId: 'dracula',
    accentPreset: 'pink',
    backgroundColor: '#abc',
    foregroundColor: 'invalid',
    uiFontSize: 42,
    codeFontSize: 4,
    contrast: 150,
    reduceMotion: 'on',
    diffMarkers: 'signs',
  });

  assert.equal(normalized.colorMode, 'light');
  assert.equal(normalized.themeId, 'dracula');
  assert.equal(normalized.accentPreset, 'pink');
  assert.equal(normalized.backgroundColor, '#AABBCC');
  assert.equal(normalized.foregroundColor, '#EDEDED');
  assert.equal(normalized.uiFontSize, 20);
  assert.equal(normalized.codeFontSize, 10);
  assert.equal(normalized.contrast, 100);
  assert.equal(normalized.reduceMotion, 'on');
  assert.equal(normalized.diffMarkers, 'signs');
  assert.equal(normalizeHexColor('#0f0', '#000000'), '#00FF00');
});

test('theme presets, separate light/dark palettes, and JSON export/import round-trip cleanly', () => {
  const withCodex = applyThemePresetToSettings(DEFAULT_APPEARANCE_SETTINGS, 'obsidian');
  assert.equal(withCodex.themeId, 'obsidian');
  assert.equal(withCodex.backgroundColor, '#0A0A0F');
  assert.equal(withCodex.accentPreset, 'purple');
  assert.equal(resolveAccentColor(withCodex.accentPreset, withCodex.customAccentHex), '#A855F7');

  const splitMode = updateActivePalette(
    { ...withCodex, separateLightDark: true, colorMode: 'light' },
    { backgroundColor: '#FAF9F6', foregroundColor: '#111111' }
  );
  assert.equal(splitMode.lightPalette.backgroundColor, '#FAF9F6');
  assert.equal(splitMode.darkPalette.backgroundColor, '#000000');

  const json = serializeThemeConfig(withCodex);
  const imported = parseImportedThemeJson(json, DEFAULT_APPEARANCE_SETTINGS);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.next.backgroundColor, '#0A0A0F');
    assert.equal(imported.next.accentPreset, 'purple');
  }

  const badImport = parseImportedThemeJson('{"backgroundColor":"nope"}', DEFAULT_APPEARANCE_SETTINGS);
  assert.equal(badImport.ok, false);

  const customizedDark = updateActivePalette(withCodex, { accentPreset: 'pink' });
  const splitEnabled = toggleSeparateLightDark(customizedDark);
  assert.equal(splitEnabled.separateLightDark, true);
  assert.equal(splitEnabled.darkPalette.themeId, 'obsidian');
  assert.equal(splitEnabled.darkPalette.accentPreset, 'pink');

  const splitDisabled = toggleSeparateLightDark(splitEnabled);
  assert.equal(splitDisabled.separateLightDark, false);
  assert.equal(splitDisabled.themeId, 'obsidian');
  assert.equal(splitDisabled.accentPreset, 'pink');
});
