import test from 'node:test';
import assert from 'node:assert/strict';
import type { Conversation } from '../types/chat.ts';
import {
  DEFAULT_DATA_CONTROL_PREFS,
  archiveAllNonEmptyConversations,
  createSharedLinkForConversation,
  revokeContactAppAccessById,
  revokeSharedLinkById,
  unarchiveConversationById,
} from './dataControls.ts';

function makeConv(id: string, messageCount: number, archived = false): Conversation {
  return {
    id,
    title: `Sohbet ${id}`,
    createdAt: 1000,
    updatedAt: 2000,
    archived,
    messages: Array.from({ length: messageCount }, (_, idx) => ({
      id: `${id}-m-${idx}`,
      role: idx % 2 === 0 ? 'user' : 'assistant',
      content: 'Test mesajı',
      createdAt: 1500 + idx,
    })),
  };
}

test('DEFAULT_DATA_CONTROL_PREFS matches reference defaults across privacy, cookies, and ads', () => {
  assert.equal(DEFAULT_DATA_CONTROL_PREFS.improveModel, true);
  assert.equal(DEFAULT_DATA_CONTROL_PREFS.locationEnabled, false);
  assert.equal(DEFAULT_DATA_CONTROL_PREFS.adPersonalization, false);
  assert.equal(DEFAULT_DATA_CONTROL_PREFS.cookiesAnalytics, true);
  assert.equal(DEFAULT_DATA_CONTROL_PREFS.marketingMeasurement, true);
  assert.equal(DEFAULT_DATA_CONTROL_PREFS.personalizedMarketing, true);
});

test('archiveAllNonEmptyConversations archives populated chats and keeps empty draft active', () => {
  const list = [makeConv('empty', 0, false), makeConv('c1', 2, false), makeConv('c2', 4, false)];
  const archived = archiveAllNonEmptyConversations(list);
  assert.equal(archived[0].archived, false);
  assert.equal(archived[1].archived, true);
  assert.equal(archived[2].archived, true);

  const restored = unarchiveConversationById(archived, 'c1');
  assert.equal(restored[1].archived, false);
  assert.equal(restored[2].archived, true);
});

test('createSharedLinkForConversation and revokeSharedLinkById manage share links cleanly', () => {
  const conv = makeConv('abc123', 2);
  const link = createSharedLinkForConversation(conv);
  assert.equal(link.conversationId, 'abc123');
  assert.ok(link.url.startsWith('https://vexa.ai/'));

  const remaining = revokeSharedLinkById([link], link.id);
  assert.equal(remaining.length, 0);
});

test('revokeContactAppAccessById removes revoked app cleanly', () => {
  const apps = [
    { id: 'app-1', appName: 'Takvim', scope: 'Ad, E-posta', enabled: true },
    { id: 'app-2', appName: 'Formlar', scope: 'Telefon, Adres', enabled: true },
  ];
  const next = revokeContactAppAccessById(apps, 'app-1');
  assert.equal(next.length, 1);
  assert.equal(next[0].id, 'app-2');
});
