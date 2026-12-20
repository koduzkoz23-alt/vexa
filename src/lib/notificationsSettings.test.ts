import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  NOTIFICATION_CATEGORIES,
  addScheduledTask,
  formatNotificationChannelsLabel,
  normalizeNotificationSettings,
  removeScheduledTask,
  toggleNotificationChannel,
  toggleScheduledTask,
} from './notificationsSettings.ts';

test('notification categories match exact defaults and contain zero brand leaks', () => {
  assert.equal(NOTIFICATION_CATEGORIES.length, 10);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.codex, ['push']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.groupChats, ['push']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.tasks, ['push', 'email']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.library, ['email']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.personalizedTips, [
    'push',
    'email',
  ]);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.usage, ['push', 'email']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.marketing, ['push']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.projects, ['email']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.health, ['push']);
  assert.deepEqual(DEFAULT_NOTIFICATION_SETTINGS.channels.responses, ['push']);

  const serialized = JSON.stringify(NOTIFICATION_CATEGORIES);
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
});

test('formatNotificationChannelsLabel and toggleNotificationChannel enforce supported channels cleanly', () => {
  assert.equal(formatNotificationChannelsLabel([]), 'Kapalı');
  assert.equal(formatNotificationChannelsLabel(['push']), 'Anlık bildirim');
  assert.equal(formatNotificationChannelsLabel(['email']), 'E-posta');
  assert.equal(
    formatNotificationChannelsLabel(['email', 'push']),
    'Anlık bildirim, E-posta'
  );

  // Unsupported channel on projects ('push') must be ignored
  const projectsAttempt = toggleNotificationChannel(
    DEFAULT_NOTIFICATION_SETTINGS,
    'projects',
    'push'
  );
  assert.deepEqual(projectsAttempt.channels.projects, ['email']);

  // Supported channel toggle on library ('push') adds push in canonical order
  const libraryWithPush = toggleNotificationChannel(
    DEFAULT_NOTIFICATION_SETTINGS,
    'library',
    'push'
  );
  assert.deepEqual(libraryWithPush.channels.library, ['push', 'email']);

  // Removing both channels leaves [] -> Kapalı
  const codexOff = toggleNotificationChannel(
    DEFAULT_NOTIFICATION_SETTINGS,
    'codex',
    'push'
  );
  assert.deepEqual(codexOff.channels.codex, []);
  assert.equal(formatNotificationChannelsLabel(codexOff.channels.codex), 'Kapalı');
});

test('normalizeNotificationSettings filters invalid channels and scheduled task CRUD works', () => {
  const normalized = normalizeNotificationSettings({
    channels: {
      codex: ['push', 'email'], // email unsupported for codex -> stripped
      library: [], // explicit empty array preserved
    },
    tasks: [
      { id: 't1', title: '  Günlük astrofizik özeti  ', schedule: 'Her gün 09:00', enabled: true },
      { id: 't2', title: '   ', schedule: 'Haftalık', enabled: true },
    ],
  });

  assert.deepEqual(normalized.channels.codex, ['push']);
  assert.deepEqual(normalized.channels.library, []);
  assert.equal(normalized.tasks.length, 1);
  assert.equal(normalized.tasks[0].title, 'Günlük astrofizik özeti');

  const added = addScheduledTask(normalized, 'Haftalık JWST bülteni', 'Pazartesi 10:00');
  assert.equal(added.tasks.length, 2);

  const toggled = toggleScheduledTask(added, added.tasks[0].id);
  assert.equal(toggled.tasks[0].enabled, false);

  const removed = removeScheduledTask(toggled, toggled.tasks[0].id);
  assert.equal(removed.tasks.length, 1);
});
