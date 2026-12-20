import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_TONE_OPTIONS,
  DEFAULT_PERSONALIZATION_SETTINGS,
  EMOJI_USAGE_OPTIONS,
  ENTHUSIASM_OPTIONS,
  HEADINGS_AND_LISTS_OPTIONS,
  VISUAL_RESPONSES_OPTIONS,
  WARMTH_OPTIONS,
  addSavedMemory,
  buildMemorySummaryHighlights,
  buildPersonalizationPromptSection,
  filterAndSortSavedMemories,
  normalizePersonalizationSettings,
  removeSavedMemory,
} from './personalization.ts';

test('normalizePersonalizationSettings preserves defaults, migrates legacy enums, and rejects invalid values', () => {
  const normalized = normalizePersonalizationSettings({
    baseTone: 'invalid-tone',
    warmth: 'high',
    emojiUsage: 'none',
    connectorSearch: true,
    referencePhotoDataUrl: 'javascript:alert(1)',
    customInstructions: {
      nickname: 'Berk',
      occupation: 'Astrofizikçi',
      aboutUser: 'Kara delik araştırmaları yapıyorum.',
      responseStyle: 'Yanıtları kısa tut.',
    },
  });

  assert.equal(normalized.baseTone, 'default');
  assert.equal(normalized.warmth, 'high');
  assert.equal(normalized.emojiUsage, 'none');
  assert.equal(normalized.connectorSearch, true);
  assert.equal(normalized.referencePhotoDataUrl, undefined);
  assert.equal(normalized.memoryEnabled, true);
  assert.equal(normalized.customInstructions.nickname, 'Berk');
  assert.equal(normalized.customInstructions.occupation, 'Astrofizikçi');

  const migrated = normalizePersonalizationSettings({
    baseTone: 'creative',
    warmth: 'balanced',
    enthusiasm: 'medium',
    emojiUsage: 'occasional',
  });
  assert.equal(migrated.baseTone, 'quirky');
  assert.equal(migrated.warmth, 'default');
  assert.equal(migrated.enthusiasm, 'default');
  assert.equal(migrated.emojiUsage, 'default');
});

test('style and tone option groups provide clear Turkish labels and descriptions', () => {
  assert.equal(BASE_TONE_OPTIONS.length, 7);
  assert.deepEqual(
    BASE_TONE_OPTIONS.map((o) => o.label),
    ['Varsayılan', 'Profesyonel', 'Dostane', 'İçten', 'Sıra Dışı', 'Pratik', 'Sivri Dilli']
  );
  assert.ok(BASE_TONE_OPTIONS.every((o) => Boolean(o.description)));
  assert.deepEqual(WARMTH_OPTIONS.map((o) => o.label), ['Daha fazla', 'Varsayılan', 'Daha az']);
  assert.deepEqual(ENTHUSIASM_OPTIONS.map((o) => o.label), ['Daha fazla', 'Varsayılan', 'Daha az']);
  assert.deepEqual(EMOJI_USAGE_OPTIONS.map((o) => o.label), ['Daha fazla', 'Varsayılan', 'Daha az']);
  assert.deepEqual(VISUAL_RESPONSES_OPTIONS.map((o) => o.label), ['Daha fazla', 'Varsayılan', 'Daha az']);
  assert.deepEqual(HEADINGS_AND_LISTS_OPTIONS.map((o) => o.label), ['Daha fazla', 'Varsayılan', 'Daha az']);
});

test('addSavedMemory and removeSavedMemory manage memory entries safely', () => {
  const withFirst = addSavedMemory(
    DEFAULT_PERSONALIZATION_SETTINGS,
    '  Kuantum yazılarında sade analojiler tercih ederim.  '
  );
  assert.equal(withFirst.savedMemories.length, 1);
  assert.equal(
    withFirst.savedMemories[0].content,
    'Kuantum yazılarında sade analojiler tercih ederim.'
  );

  const emptyIgnored = addSavedMemory(withFirst, '   ');
  assert.equal(emptyIgnored.savedMemories.length, 1);

  const removed = removeSavedMemory(withFirst, withFirst.savedMemories[0].id);
  assert.equal(removed.savedMemories.length, 0);
});

test('filterAndSortSavedMemories filters in Turkish locale and sorts by newest, oldest, and alphabetical', () => {
  const entries = [
    { id: '1', content: 'Zaman genişlemesi notları', createdAt: 100 },
    { id: '2', content: 'Jeopolitik İstihbarat kitabı okuma listesinde', createdAt: 300 },
    { id: '3', content: 'Astrofizik kaynakları eklensin', createdAt: 200 },
  ];

  const filtered = filterAndSortSavedMemories(entries, 'İstihbarat', 'newest');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, '2');

  const newest = filterAndSortSavedMemories(entries, '', 'newest').map((e) => e.id);
  assert.deepEqual(newest, ['2', '3', '1']);

  const oldest = filterAndSortSavedMemories(entries, '', 'oldest').map((e) => e.id);
  assert.deepEqual(oldest, ['1', '3', '2']);

  const alpha = filterAndSortSavedMemories(entries, '', 'alpha').map((e) => e.id);
  assert.deepEqual(alpha, ['3', '2', '1']);
});

test('buildMemorySummaryHighlights derives structured highlights from active prefs', () => {
  assert.equal(buildMemorySummaryHighlights(DEFAULT_PERSONALIZATION_SETTINGS).length, 0);

  const populated = addSavedMemory(
    {
      ...DEFAULT_PERSONALIZATION_SETTINGS,
      customInstructions: {
        nickname: 'Berk',
        occupation: 'Astrofizikçi',
        aboutUser: 'Kara delikler',
        responseStyle: '',
      },
    },
    'Özet sever'
  );
  const highlights = buildMemorySummaryHighlights(populated);
  assert.deepEqual(
    highlights.map((h) => h.id),
    ['nickname', 'occupation', 'about', 'saved-count']
  );
});

test('buildPersonalizationPromptSection emits active tone, instructions, nickname, occupation, and memories only when enabled', () => {
  assert.equal(buildPersonalizationPromptSection(DEFAULT_PERSONALIZATION_SETTINGS), '');

  const customized = addSavedMemory(
    {
      ...DEFAULT_PERSONALIZATION_SETTINGS,
      baseTone: 'professional',
      emojiUsage: 'none',
      customInstructions: {
        nickname: 'Kaşif',
        occupation: 'Fizik Öğrencisi',
        aboutUser: 'Astrofizik öğrencisiyim.',
        responseStyle: 'Önce 2 cümle özetle.',
      },
    },
    'Kaynak bağlantılarını ekle.'
  );

  const prompt = buildPersonalizationPromptSection(customized);
  assert.match(prompt, /Temel üslup:/);
  assert.match(prompt, /Emoji kullanımı:.*emoji kullanımını/i);
  assert.match(prompt, /Kaşif/);
  assert.match(prompt, /Fizik Öğrencisi/);
  assert.match(prompt, /Astrofizik öğrencisiyim\./);
  assert.match(prompt, /Önce 2 cümle özetle\./);
  assert.match(prompt, /Kaynak bağlantılarını ekle\./);

  const disabledMemory = buildPersonalizationPromptSection({
    ...customized,
    memoryEnabled: false,
    referenceRecordings: false,
  });
  assert.doesNotMatch(disabledMemory, /Kaynak bağlantılarını ekle\./);
  assert.match(disabledMemory, /Bellek kapalı/);
  assert.match(disabledMemory, /Kayıt geçmişi referansı: Kapalı/);
});
