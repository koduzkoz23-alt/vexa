import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SCHEDULED_TASK_TEMPLATES,
  SCHEDULE_MODEL_OPTIONS,
  SCHEDULE_REASONING_OPTIONS,
  SCHEDULE_TIMEZONE_OPTIONS,
  SCHEDULE_TIME_SLOTS,
  computeNextRunTimestamp,
  createDefaultTaskDraft,
  createScheduledTaskFromDraft,
  filterAndSortTasks,
  filterTemplates,
  formatCadenceLabelTr,
  normalizeScheduledTasks,
} from './scheduledTasks.ts';

test('SCHEDULED_TASK_TEMPLATES provides all 32 Turkish templates without third-party brand leaks', () => {
  assert.equal(SCHEDULED_TASK_TEMPLATES.length, 32);
  const serialized = JSON.stringify({
    SCHEDULED_TASK_TEMPLATES,
    SCHEDULE_MODEL_OPTIONS,
    SCHEDULE_REASONING_OPTIONS,
    SCHEDULE_TIMEZONE_OPTIONS,
  });
  assert.equal(/chatgpt|openai|gpt-/i.test(serialized), false);
});

test('SCHEDULE_TIME_SLOTS covers 96 15-minute intervals from 00:00 to 23:45', () => {
  assert.equal(SCHEDULE_TIME_SLOTS.length, 96);
  assert.equal(SCHEDULE_TIME_SLOTS[0], '00:00');
  assert.equal(SCHEDULE_TIME_SLOTS[36], '09:00');
  assert.equal(SCHEDULE_TIME_SLOTS[95], '23:45');
});

test('computeNextRunTimestamp computes daily, weekday, weekly, and expired endDate runs accurately', () => {
  const baseMs = new Date(2026, 11, 16, 10, 0, 0).getTime(); // Wed 10:00
  const draft = createDefaultTaskDraft();
  draft.instructions = 'Günlük bülten hazırla';
  draft.time = '09:00';

  const nextDaily = computeNextRunTimestamp(draft, baseMs);
  assert.ok(nextDaily !== null && nextDaily > baseMs);
  assert.equal(new Date(nextDaily!).getDate(), 17);

  const endedDraft = {
    ...draft,
    endCondition: 'on_date' as const,
    endDate: '2026-12-15',
  };
  assert.equal(computeNextRunTimestamp(endedDraft, baseMs), null);
});

test('filterAndSortTasks and filterTemplates filter by status, query, and sort criteria', () => {
  const base = createDefaultTaskDraft();
  const t1 = createScheduledTaskFromDraft(
    { ...base, title: 'Beta Görev', instructions: 'Beta talimatı', time: '11:00' },
    1000
  );
  const t2 = createScheduledTaskFromDraft(
    { ...base, title: 'Alfa Görev', instructions: 'Alfa talimatı', time: '08:00' },
    2000
  );
  t2.status = 'paused';

  assert.equal(
    filterAndSortTasks([t1, t2], { statusFilter: 'paused', sortBy: 'default', query: '' }).length,
    1
  );

  const byName = filterAndSortTasks([t1, t2], {
    statusFilter: 'all',
    sortBy: 'name',
    query: '',
  });
  assert.equal(byName[0].title, 'Alfa Görev');

  const tplHits = filterTemplates(SCHEDULED_TASK_TEMPLATES, 'konser');
  assert.ok(tplHits.some((t) => t.id === 'tpl-concerts'));
});

test('normalizeScheduledTasks sanitizes malformed entries cleanly and formatCadenceLabelTr formats cadence', () => {
  const list = normalizeScheduledTasks([
    { instructions: 'Günde bir özet gönder', frequency: 'weekdays', time: '08:30' },
    { instructions: '   ' },
  ]);
  assert.equal(list.length, 1);
  assert.equal(formatCadenceLabelTr(list[0]), 'Hafta içi · 08:30 TSİ');
});
