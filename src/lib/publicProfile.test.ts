import test from 'node:test';
import assert from 'node:assert/strict';
import type { Conversation } from '../types/chat.ts';
import {
  computeProfileInsights,
  computeProfileTokenAnalytics,
  estimateTokens,
  formatCompactTokens,
  getInitials,
  getProfileDisplayUrl,
  getProfileShareUrl,
  validateShowcaseSite,
} from './publicProfile.ts';

test('getInitials, estimateTokens, and formatCompactTokens format Turkish outputs cleanly', () => {
  assert.equal(getInitials('Berk Kartal'), 'BK');
  assert.equal(getInitials('Vexa'), 'VE');
  assert.equal(estimateTokens(''), 0);
  assert.equal(estimateTokens('merhaba dunya'), 4);
  assert.equal(formatCompactTokens(0), '0');
  assert.equal(formatCompactTokens(1250), '1.250');
  assert.equal(formatCompactTokens(12400), '12,4 B');
  assert.equal(formatCompactTokens(1500000), '1,5 Mn');
  assert.equal(getProfileDisplayUrl('@BerkKartal'), 'vexa.app/u/berkkartal');
  assert.equal(getProfileShareUrl('berk_1'), 'https://vexa.app/u/berk_1');
});

test('validateShowcaseSite normalizes https and rejects invalid URLs', () => {
  assert.equal(validateShowcaseSite('', 'ornek.com').ok, false);
  assert.equal(validateShowcaseSite('Site', 'not-a-domain').ok, false);
  const ok = validateShowcaseSite('Portfolyo', 'berkkartal.dev');
  assert.equal(ok.ok, true);
  assert.equal(ok.url, 'https://berkkartal.dev/');
});

test('computeProfileTokenAnalytics calculates totals, peak, streaks, and 52-week dot grid', () => {
  const day = 24 * 60 * 60 * 1000;
  const now = new Date(2026, 11, 19, 12, 0, 0).getTime();

  const conversations: Conversation[] = [
    {
      id: 'c1',
      title: 'Test',
      createdAt: now - 2 * day,
      updatedAt: now,
      messages: [
        { id: 'm1', role: 'user', content: 'a'.repeat(40), createdAt: now - 2 * day },
        { id: 'm2', role: 'assistant', content: 'b'.repeat(80), createdAt: now - day },
        { id: 'm3', role: 'user', content: 'c'.repeat(120), createdAt: now },
      ],
    },
    {
      id: 'temp',
      title: 'Temp',
      temporary: true,
      createdAt: now,
      updatedAt: now,
      messages: [{ id: 'mt', role: 'user', content: 'x'.repeat(400), createdAt: now }],
    },
  ];

  const daily = computeProfileTokenAnalytics(conversations, 'daily', now, 52);
  assert.equal(daily.totalTokens, 60);
  assert.equal(daily.peakDailyTokens, 30);
  assert.equal(daily.longestStreakDays, 3);
  assert.equal(daily.currentStreakDays, 3);
  assert.equal(daily.weeks.length, 52);
  assert.equal(daily.weeks[0].length, 7);

  const cumulative = computeProfileTokenAnalytics(conversations, 'cumulative', now, 52);
  const lastCell = cumulative.weeks[51][6];
  assert.equal(lastCell.displayValue, 60);

  const insights = computeProfileInsights({
    conversations,
    connectedPluginCount: 2,
    customSkillCount: 1,
    thinkingMode: 'fast',
  });
  assert.equal(insights.discoveredSkillsCount, 3);
  assert.equal(insights.topReasoningLabel, 'Hızlı');
});
