import test from 'node:test';
import assert from 'node:assert/strict';
import { getSettingsUiCopy, resolveUiLocale } from './settingsLocalization.ts';
import { SETTINGS_NAV_GROUPS } from './settingsCatalog.ts';

test('resolveUiLocale maps explicit language tags and defaults safely to tr', () => {
  assert.equal(resolveUiLocale('auto'), 'tr');
  assert.equal(resolveUiLocale('tr-TR'), 'tr');
  assert.equal(resolveUiLocale('en-US'), 'en');
  assert.equal(resolveUiLocale('en-GB'), 'en');
  assert.equal(resolveUiLocale('de-DE'), 'de');
  assert.equal(resolveUiLocale('fr-CA'), 'fr');
  assert.equal(resolveUiLocale('es-ES'), 'es');
  assert.equal(resolveUiLocale('ja-JP'), 'tr');
});

test('getSettingsUiCopy translates all nav groups and items without third-party brand leaks', () => {
  const locales = ['tr-TR', 'en-US', 'de-DE', 'fr-FR', 'es-ES'];

  for (const tag of locales) {
    const copy = getSettingsUiCopy(tag);
    for (const group of SETTINGS_NAV_GROUPS) {
      assert.ok(copy.navGroups[group.id]?.trim().length > 0);
      for (const item of group.items) {
        assert.ok(copy.navItems[item.id]?.trim().length > 0);
      }
    }
    const serialized = JSON.stringify(copy);
    assert.doesNotMatch(serialized, /ChatGPT|OpenAI|Gemini|Claude/i);
  }

  assert.equal(getSettingsUiCopy('en-US').general.title, 'General');
  assert.equal(getSettingsUiCopy('de-DE').general.title, 'Allgemein');
  assert.equal(getSettingsUiCopy('fr-FR').general.title, 'Général');
  assert.equal(getSettingsUiCopy('tr-TR').general.title, 'Genel');
});
