import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIRESTORE_ID_REGEX,
  MAX_ATTACHMENTS_PER_MSG,
  MAX_FIRESTORE_ID_LEN,
  MAX_MESSAGE_CONTENT_LEN,
  MAX_PROJECT_NAME_LEN,
  MAX_SOURCES_PER_MSG,
  MAX_TITLE_LEN,
  buildConversationPayload,
  buildMessagePayload,
  buildProjectPayload,
  buildUserProfilePayload,
  sanitizeFirestoreId,
  sanitizePreferencesForCloud,
} from './cloudPayload.ts';

test('sanitizeFirestoreId strips unsafe path characters and bounds length to 128', () => {
  const dirty = 'conv/../../$weird id!'.repeat(20);
  const clean = sanitizeFirestoreId(dirty, 'conv');
  assert.ok(clean.length <= MAX_FIRESTORE_ID_LEN);
  assert.match(clean, FIRESTORE_ID_REGEX);
  assert.ok(sanitizeFirestoreId('   ', 'fallback').startsWith('fallback-'));
});

test('buildUserProfilePayload enforces bounds and strips empty photoURL', () => {
  const profile = buildUserProfilePayload({
    uid: 'user-123',
    email: 'koduzkoz23@gmail.com',
    displayName: '   ',
    photoURL: '   ',
    planTier: 'pro',
  });
  assert.equal(profile.displayName, 'Vexa Kullanıcısı');
  assert.equal(profile.planTier, 'pro');
  assert.equal('photoURL' in profile, false);
});

test('buildConversationPayload bounds title, preview, and messageCount', () => {
  const payload = buildConversationPayload('user-1', {
    id: 'conv-1',
    title: 'A'.repeat(400),
    createdAt: 1000,
    updatedAt: 2000,
    archived: true,
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'B'.repeat(500),
        createdAt: 1001,
      },
    ],
  });
  assert.equal(payload.title.length, MAX_TITLE_LEN);
  assert.equal(payload.lastMessagePreview.length, 300);
  assert.equal(payload.archived, true);
  assert.equal(payload.messageCount, 1);
});

test('buildMessagePayload strips binary base64 blobs and enforces attachment/source caps', () => {
  const msg = buildMessagePayload('user-1', 'conv-1', {
    id: 'm-1',
    role: 'assistant',
    content: 'Z'.repeat(MAX_MESSAGE_CONTENT_LEN + 500),
    createdAt: 123,
    attachments: Array.from({ length: 10 }, (_, i) => ({
      id: `a-${i}`,
      name: `img-${i}.png`,
      mimeType: 'image/png',
      size: 2048,
      kind: 'image' as const,
      base64Data: 'HUGE_BASE64_DATA',
      previewUrl: 'data:image/png;base64,HUGE',
    })),
    sources: Array.from({ length: 20 }, (_, i) => ({
      title: `Source ${i}`,
      url: `https://vexa.ai/${i}`,
      kind: 'post' as const,
    })),
  });

  assert.equal(msg.content.length, MAX_MESSAGE_CONTENT_LEN);
  assert.equal(msg.attachmentMeta?.length, MAX_ATTACHMENTS_PER_MSG);
  assert.equal(msg.sources?.length, MAX_SOURCES_PER_MSG);
  assert.equal('base64Data' in (msg.attachmentMeta?.[0] ?? {}), false);
  assert.equal('previewUrl' in (msg.attachmentMeta?.[0] ?? {}), false);
});

test('buildProjectPayload enforces max project name length', () => {
  const proj = buildProjectPayload('user-1', {
    id: 'p1',
    name: 'K'.repeat(300),
  });
  assert.equal(proj.name.length, MAX_PROJECT_NAME_LEN);
});

test('sanitizePreferencesForCloud produces bounded maps without binary data', () => {
  const clean = sanitizePreferencesForCloud({
    general: { appLanguage: 'tr-TR', higherReasoningEnabled: true },
    appSettings: { syncIntervalMinutes: 15, extraSiteNotes: 'not', speechRate: 1.1 },
    sidebarPrefs: {
      showImages: true,
      showLibrary: true,
      showPlugins: true,
      showRecents: true,
      showProjects: true,
    },
  });
  assert.equal(clean.general?.appLanguage, 'tr-TR');
  assert.equal(clean.appSettings?.syncIntervalMinutes, 15);
  assert.equal(clean.sidebarPrefs?.showProjects, true);
});

test('multi-byte Turkish strings stay within Firestore UTF-8 byte limits', () => {
  const turkishTitle = 'Şğüıçö '.repeat(60);
  const turkishBody = 'ğüşiöçİĞÜŞÖÇ '.repeat(3500);
  const conv = buildConversationPayload('user-1', {
    id: 'conv-tr',
    title: turkishTitle,
    createdAt: 1000,
    updatedAt: 2000,
    messages: [
      {
        id: 'm-tr',
        role: 'assistant',
        content: turkishBody,
        createdAt: 1001,
      },
    ],
  });
  const msg = buildMessagePayload('user-1', 'conv-tr', {
    id: 'm-tr',
    role: 'assistant',
    content: turkishBody,
    createdAt: 1001,
  });

  const enc = new TextEncoder();
  assert.ok(enc.encode(conv.title).length <= MAX_TITLE_LEN);
  assert.ok(enc.encode(conv.lastMessagePreview).length <= 300);
  assert.ok(enc.encode(msg.content).length <= MAX_MESSAGE_CONTENT_LEN);
});
