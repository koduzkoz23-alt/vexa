import assert from 'node:assert/strict';
import test from 'node:test';
import { BUILTIN_PLUGINS } from '../data/pluginsCatalog.ts';
import type { Conversation } from '../types/chat.ts';
import {
  COMPOSER_BUILTIN_TOOLS,
  buildComposerDirectivePrefix,
  filterComposerMenuItems,
  forkConversationAtMessage,
  formatMessageTimestampTr,
  sortConversationsWithPins,
} from './conversationActions.ts';

test('formatMessageTimestampTr formats today, yesterday, and older dates cleanly', () => {
  const now = new Date(2026, 11, 17, 17, 30, 0).getTime();
  const today = new Date(2026, 11, 17, 16, 48, 0).getTime();
  const yesterday = new Date(2026, 11, 16, 9, 5, 0).getTime();
  const older = new Date(2025, 3, 2, 14, 15, 0).getTime();

  assert.equal(formatMessageTimestampTr(today, now), 'bugün, 16:48');
  assert.equal(formatMessageTimestampTr(yesterday, now), 'dün, 09:05');
  assert.match(formatMessageTimestampTr(older, now), /2025, 14:15/);
});

test('sortConversationsWithPins keeps pinned conversations first ordered by updatedAt', () => {
  const base: Conversation[] = [
    { id: 'c1', title: 'Normal yeni', messages: [], createdAt: 1, updatedAt: 500 },
    { id: 'c2', title: 'Sabit eski', messages: [], createdAt: 1, updatedAt: 100, pinned: true },
    { id: 'c3', title: 'Sabit yeni', messages: [], createdAt: 1, updatedAt: 300, pinned: true },
    { id: 'c4', title: 'Normal eski', messages: [], createdAt: 1, updatedAt: 50 },
  ];

  const sorted = sortConversationsWithPins(base);
  assert.deepEqual(
    sorted.map((c) => c.id),
    ['c3', 'c2', 'c1', 'c4']
  );
});

test('forkConversationAtMessage creates a branched conversation up to selected turn', () => {
  const source: Conversation = {
    id: 'conv-1',
    title: 'Sohbet Başlatma',
    createdAt: 100,
    updatedAt: 200,
    projectId: 'proj-9',
    messages: [
      { id: 'u1', role: 'user', content: 'Merhaba', createdAt: 110 },
      { id: 'a1', role: 'assistant', content: 'Burada mısın?', createdAt: 120 },
      { id: 'u2', role: 'user', content: 'Devam et', createdAt: 130 },
      { id: 'a2', role: 'assistant', content: 'Sonraki yanıt', createdAt: 140 },
    ],
  };

  const forked = forkConversationAtMessage(source, 'a1', 9999);
  assert.ok(forked);
  assert.equal(forked.title, 'Sohbet Başlatma (Dal)');
  assert.equal(forked.projectId, 'proj-9');
  assert.equal(forked.messages.length, 2);
  assert.equal(forked.messages[1].content, 'Burada mısın?');
});

test('filterComposerMenuItems filters tools and plugins in Turkish locale', () => {
  const emptyQuery = filterComposerMenuItems(
    COMPOSER_BUILTIN_TOOLS,
    BUILTIN_PLUGINS,
    ['github'],
    ''
  );
  assert.equal(emptyQuery.tools.length, COMPOSER_BUILTIN_TOOLS.length);
  assert.deepEqual(
    emptyQuery.plugins.map((p) => p.id),
    ['github']
  );

  const searchQuery = filterComposerMenuItems(
    COMPOSER_BUILTIN_TOOLS,
    BUILTIN_PLUGINS,
    [],
    'sermaye'
  );
  assert.equal(searchQuery.tools.length, 0);
  assert.ok(searchQuery.plugins.some((p) => p.id === 'kamu-sermayesi'));

  const toolQuery = filterComposerMenuItems(
    COMPOSER_BUILTIN_TOOLS,
    BUILTIN_PLUGINS,
    [],
    'araştırma'
  );
  assert.ok(toolQuery.tools.some((t) => t.id === 'deep-research'));
});

test('buildComposerDirectivePrefix formats mode and plugin context cleanly', () => {
  const text = buildComposerDirectivePrefix('web-search', 'GitHub');
  assert.match(text, /Web araması modu/);
  assert.match(text, /GitHub/);
});
