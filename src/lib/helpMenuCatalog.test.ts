import assert from 'node:assert/strict';
import test from 'node:test';
import {
  APP_DOWNLOAD_GUIDES,
  HELP_CENTER_ARTICLES,
  HELP_TOPIC_NAV_ITEMS,
  PRIVACY_CENTER_APPROACH_CARDS,
  PRIVACY_CENTER_ARTICLES,
  PRIVACY_CENTER_OPTIONS,
  PRIVACY_CENTER_PILLARS,
  PRIVACY_POLICY_SECTIONS,
  RELEASE_NOTES,
  TERMS_OF_SERVICE_SECTIONS,
  createBugReportEntry,
  filterHelpCenterArticles,
  validateBugReportDraft,
} from './helpMenuCatalog.ts';

test('HELP_TOPIC_NAV_ITEMS defines all 7 Yardım modal views cleanly', () => {
  const ids = HELP_TOPIC_NAV_ITEMS.map((i) => i.id);
  assert.deepEqual(ids, [
    'help-center',
    'privacy-center',
    'release-notes',
    'download-apps',
    'terms',
    'privacy-policy',
    'report-bug',
  ]);
});

test('filterHelpCenterArticles matches Turkish queries with case/locale folding', () => {
  assert.equal(
    filterHelpCenterArticles(HELP_CENTER_ARTICLES, '').length,
    HELP_CENTER_ARTICLES.length
  );
  const securityMatches = filterHelpCenterArticles(HELP_CENTER_ARTICLES, 'kısıtlama');
  assert.ok(securityMatches.some((a) => a.id === 'security-lockdown'));
  const tempMatches = filterHelpCenterArticles(HELP_CENTER_ARTICLES, 'geçici');
  assert.ok(tempMatches.some((a) => a.id === 'temporary-chat'));
});

test('validateBugReportDraft enforces meaningful summary and description lengths', () => {
  assert.ok(validateBugReportDraft({ summary: 'ab', details: 'Uzun aciklama metni' }));
  assert.ok(validateBugReportDraft({ summary: 'Başlık', details: 'Kısa' }));
  assert.equal(
    validateBugReportDraft({
      summary: 'Haritalar filtresi',
      details: 'Arama çubuğunda Türkçe karakter yazınca sonuçlar güncellenmiyor.',
    }),
    null
  );
});

test('createBugReportEntry generates structured ticket ID and trimmed fields', () => {
  const entry = createBugReportEntry({
    category: 'arayuz',
    summary: '  Menü hizalaması  ',
    details: '  Mobil ekranda alt menü taşması gözlendi.  ',
    environmentNote: '1440x900 · Free',
  });
  assert.match(entry.id, /^VX-[A-Z0-9]+-[A-Z0-9]{4}$/);
  assert.equal(entry.summary, 'Menü hizalaması');
  assert.equal(entry.details, 'Mobil ekranda alt menü taşması gözlendi.');
});

test('help catalog content keeps strict Vexa branding without third-party leaks', () => {
  const serialized = JSON.stringify({
    HELP_CENTER_ARTICLES,
    PRIVACY_CENTER_PILLARS,
    PRIVACY_CENTER_OPTIONS,
    PRIVACY_CENTER_APPROACH_CARDS,
    PRIVACY_CENTER_ARTICLES,
    RELEASE_NOTES,
    APP_DOWNLOAD_GUIDES,
    TERMS_OF_SERVICE_SECTIONS,
    PRIVACY_POLICY_SECTIONS,
  });
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
  assert.match(serialized, /Vexa/);
});
