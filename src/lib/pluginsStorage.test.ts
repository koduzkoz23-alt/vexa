import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_PLUGINS,
  BUILTIN_SKILLS,
  PLUGIN_CATEGORIES,
  type PluginItem,
} from '../data/pluginsCatalog.ts';
import {
  applyConnectPlugin,
  applyDisconnectPlugin,
  filterPlugins,
  filterSkills,
  getPluginPermissionScopes,
  validatePluginEmail,
} from './pluginsStorage.ts';

test('plugins catalog includes all 19 reference categories and non-empty items', () => {
  assert.equal(PLUGIN_CATEGORIES.length, 19);
  for (const cat of PLUGIN_CATEGORIES) {
    const count = BUILTIN_PLUGINS.filter((p) => p.categoryId === cat.id).length;
    assert.ok(count >= 6, `Category ${cat.id} should have at least 6 plugins`);
  }
});

test('filterPlugins filters by Turkish search query, category, and Senin oluşturdukların scope', () => {
  const customItem: PluginItem = {
    id: 'custom-mcp-1',
    name: 'Özel Vexa MCP',
    description: 'Özel veri sunucusu',
    categoryId: 'gelistirici',
    brandBg: '#18181B',
    glyph: 'sites',
    source: 'created',
  };
  const all = [customItem, ...BUILTIN_PLUGINS];

  const byQuery = filterPlugins(all, {
    query: 'güvenlik',
    categoryId: 'all',
    scope: 'all',
  });
  assert.ok(byQuery.some((p) => p.id === 'codex-guvenlik'));

  const onlyCreated = filterPlugins(all, {
    query: '',
    categoryId: 'all',
    scope: 'created',
  });
  assert.deepEqual(
    onlyCreated.map((p) => p.id),
    ['custom-mcp-1']
  );

  const byCat = filterPlugins(all, {
    query: '',
    categoryId: 'bilimsel-arastirma',
    scope: 'all',
  });
  assert.equal(byCat.length, 6);
});

test('filterSkills matches by name, tag, or description', () => {
  const matched = filterSkills(BUILTIN_SKILLS, 'astrofizik');
  assert.equal(matched.length, 1);
  assert.equal(matched[0].id, 'skill-astrofizik-analizi');
});

test('validatePluginEmail accepts valid emails and rejects malformed input', () => {
  assert.equal(validatePluginEmail('').valid, false);
  assert.equal(validatePluginEmail('not-an-email').valid, false);
  const ok = validatePluginEmail('  Kullanici@Gmail.COM  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'kullanici@gmail.com');
});

test('getPluginPermissionScopes returns domain-specific Turkish scopes', () => {
  const calendarScopes = getPluginPermissionScopes({
    id: 'google-calendar',
    name: 'Google Calendar',
    categoryId: 'uretkenlik',
  });
  assert.equal(calendarScopes.length, 3);
  assert.ok(calendarScopes[0].title.includes('müsaitlik'));

  const gmailScopes = getPluginPermissionScopes({
    id: 'gmail',
    name: 'Gmail',
    categoryId: 'iletisim',
  });
  assert.equal(gmailScopes.length, 3);
  assert.ok(gmailScopes[0].id.startsWith('mail.'));
});

test('applyConnectPlugin and applyDisconnectPlugin keep ids, accounts, and saved emails in sync', () => {
  const connected = applyConnectPlugin(
    {
      connectedIds: [],
      accounts: {},
      savedEmails: [],
    },
    {
      pluginId: 'google-calendar',
      email: 'Berk@Gmail.com',
      displayName: 'Berk Kartal',
      providerLabel: 'Google',
      grantedScopes: ['calendar.availability'],
      connectedAt: '2026-12-19T10:00:00.000Z',
    }
  );

  assert.deepEqual(connected.connectedIds, ['google-calendar']);
  assert.equal(connected.accounts['google-calendar']?.email, 'berk@gmail.com');
  assert.equal(connected.savedEmails.length, 1);
  assert.equal(connected.savedEmails[0].email, 'berk@gmail.com');

  const disconnected = applyDisconnectPlugin(connected, 'google-calendar');
  assert.deepEqual(disconnected.connectedIds, []);
  assert.equal(disconnected.accounts['google-calendar'], undefined);
});
