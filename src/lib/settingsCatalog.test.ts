import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CODE_REVIEW_PROVIDERS,
  CODE_REVIEW_TRIGGERS,
  DEFAULT_CODE_REVIEW_PREFS,
  DEFAULT_PASSWORDS_PREFS,
  PASSWORD_MANAGER_OPTIONS,
  PERMISSION_POLICY_OPTIONS,
  SETTINGS_NAV_GROUPS,
  filterCodeReviewRepos,
  filterSavedCredentials,
  filterSettingsNavGroups,
  type CodeReviewRepo,
  type SavedCredentialMeta,
} from './settingsCatalog.ts';

test('SETTINGS_NAV_GROUPS defines all 5 reference sections and 20 items', () => {
  assert.equal(SETTINGS_NAV_GROUPS.length, 5);
  assert.deepEqual(
    SETTINGS_NAV_GROUPS.map((g) => g.title),
    ['Hesap', 'Uygulama', 'Veri ve Gizlilik', 'Entegrasyonlar', 'Kodlama']
  );
  const totalItems = SETTINGS_NAV_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  assert.equal(totalItems, 20);
});

test('filterSettingsNavGroups filters items using Turkish locale matching', () => {
  const emptyQuery = filterSettingsNavGroups(SETTINGS_NAV_GROUPS, '');
  assert.equal(emptyQuery.length, 5);

  const eklentiler = filterSettingsNavGroups(SETTINGS_NAV_GROUPS, 'eklenti');
  assert.equal(eklentiler.length, 1);
  assert.equal(eklentiler[0].title, 'Entegrasyonlar');
  assert.equal(eklentiler[0].items[0].id, 'plugins');

  const depolama = filterSettingsNavGroups(SETTINGS_NAV_GROUPS, 'DEPOLAMA');
  assert.equal(depolama.length, 1);
  assert.equal(depolama[0].items[0].id, 'storage');
});

test('PERMISSION_POLICY_OPTIONS matches all 3 Turkish permission policies', () => {
  assert.deepEqual(
    PERMISSION_POLICY_OPTIONS.map((opt) => opt.label),
    [
      'Her zaman sor',
      'Yalnızca okuma yapan araçlara izin ver',
      'Düşük riskli araçlara izin ver',
    ]
  );
});

test('code review options and repository filter work for GitHub and GitLab', () => {
  assert.deepEqual(
    CODE_REVIEW_PROVIDERS.map((p) => p.label),
    ['GitHub', 'GitLab']
  );
  assert.deepEqual(
    CODE_REVIEW_TRIGGERS.map((t) => t.label),
    ['PR açıldığında', 'Her push işleminde', 'Akıllı algılama (Deneysel)']
  );
  assert.equal(DEFAULT_CODE_REVIEW_PREFS.provider, 'github');
  assert.equal(DEFAULT_CODE_REVIEW_PREFS.trigger, 'pr_opened');

  const sampleRepos: CodeReviewRepo[] = [
    { id: '1', name: 'vexa-web', provider: 'github', autoReviewOverride: true },
    { id: '2', name: 'astro-sim', provider: 'gitlab', autoReviewOverride: false },
  ];
  assert.equal(filterCodeReviewRepos(sampleRepos, 'github', 'vexa').length, 1);
  assert.equal(filterCodeReviewRepos(sampleRepos, 'gitlab', 'vexa').length, 0);
});

test('password manager defaults and saved credential search filter work cleanly', () => {
  assert.equal(DEFAULT_PASSWORDS_PREFS.defaultManager, 'unset');
  assert.equal(DEFAULT_PASSWORDS_PREFS.onePasswordConnected, false);
  assert.deepEqual(
    PASSWORD_MANAGER_OPTIONS.map((opt) => opt.label),
    ['Vexa Parolalar', '1Password']
  );

  const items: SavedCredentialMeta[] = [
    {
      id: 'cred-1',
      site: 'vexa.ai',
      username: 'editor@vexa.ai',
      source: '1password',
      updatedAt: 'Bugün',
    },
    {
      id: 'cred-2',
      site: 'github.com',
      username: 'dev-ekip',
      source: 'vexa_passwords',
      updatedAt: 'Dün',
    },
  ];
  assert.equal(filterSavedCredentials(items, 'vexa').length, 1);
  assert.equal(filterSavedCredentials(items, 'DEV-EKİP').length, 1);
  assert.equal(filterSavedCredentials(items, 'yok').length, 0);
});
