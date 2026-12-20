import test from 'node:test';
import assert from 'node:assert/strict';
import type { Conversation } from '../types/chat.ts';
import {
  computeFeatureUsageSeries,
  computeMessageVolumeSeries,
  computeMonthlyQuotaOverview,
  computePeriodBounds,
  computeRollingWindowLimits,
  computeToolActivitySummary,
  USAGE_GROUP_BY_OPTIONS,
} from './usageAnalytics.ts';

const NOW_MS = new Date(2026, 11, 15, 14, 30, 0).getTime(); // 15 Ara 2026

function makeSampleConversations(): Conversation[] {
  return [
    {
      id: 'conv-1',
      title: 'Kara delikler',
      createdAt: NOW_MS - 3 * 24 * 60 * 60 * 1000,
      updatedAt: NOW_MS - 2 * 60 * 60 * 1000,
      messages: [
        {
          id: 'm-1',
          role: 'user',
          content: 'Merhaba',
          createdAt: NOW_MS - 2 * 24 * 60 * 60 * 1000,
        },
        {
          id: 'm-2',
          role: 'user',
          content: 'Kuantum dolanıklık ile klasik korelasyon arasındaki farkı karşılaştır.',
          createdAt: NOW_MS - 2 * 60 * 60 * 1000,
          attachments: [
            {
              id: 'att-1',
              name: 'spektrum.png',
              mimeType: 'image/png',
              size: 1024,
              kind: 'image',
            },
          ],
        },
        {
          id: 'm-3',
          role: 'assistant',
          content: 'Yanıt metni',
          createdAt: NOW_MS - 2 * 60 * 60 * 1000 + 5000,
          sources: [
            {
              title: 'Kuantum',
              url: 'https://vexa.ai/p/kuantum.html',
              kind: 'post',
            },
          ],
        },
      ],
    },
  ];
}

test('USAGE_GROUP_BY_OPTIONS defines all 4 grouping filters without brand leaks', () => {
  assert.deepEqual(
    USAGE_GROUP_BY_OPTIONS.map((o) => o.label),
    ['Özelliğe göre', 'Modele göre', 'Platforma göre', 'Tur başlangıcına göre']
  );
  assert.doesNotMatch(JSON.stringify(USAGE_GROUP_BY_OPTIONS), /ChatGPT|OpenAI/i);
});

test('computeMonthlyQuotaOverview computes real remaining credits, countdown, and reset grants', () => {
  const emptyOverview = computeMonthlyQuotaOverview({
    plan: 'free',
    conversations: [],
    resetHistory: [],
    nowMs: NOW_MS,
  });
  assert.equal(emptyOverview.spec.displayName, 'Vexa Free');
  assert.equal(emptyOverview.spec.monthlyPriceLabel, '$0 / ay');
  assert.equal(emptyOverview.remainingPercent, 100);
  assert.equal(emptyOverview.availableResetGrants, 0);
  assert.match(emptyOverview.countdownLabel, /gün .* sa\. sonra sıfırlanır/);

  const convs = makeSampleConversations();
  const activeOverview = computeMonthlyQuotaOverview({
    plan: 'free',
    conversations: convs,
    resetHistory: [],
    nowMs: NOW_MS,
  });
  assert.ok(activeOverview.usedCredits > 0);
  assert.ok(activeOverview.remainingPercent < 100);

  // Applying a reset event restores 100% remaining credits
  const resetOverview = computeMonthlyQuotaOverview({
    plan: 'plus',
    conversations: convs,
    resetHistory: [
      { id: 'rst-1', createdAt: NOW_MS - 1000, scope: 'all', note: 'Sıfırlama' },
    ],
    nowMs: NOW_MS,
  });
  assert.equal(resetOverview.remainingPercent, 100);
  assert.equal(resetOverview.availableResetGrants, 1);
});

test('computePeriodBounds formats 7g range accurately', () => {
  const bounds = computePeriodBounds('7g', 0, NOW_MS);
  assert.equal(bounds.dayCount, 7);
  assert.equal(bounds.label, '9–15 Ara 2026');
});

test('computeFeatureUsageSeries, rolling limits, tool activity, and messages compute accurate metrics', () => {
  const conversations = makeSampleConversations();

  const features = computeFeatureUsageSeries({
    conversations,
    range: '7g',
    offset: 0,
    groupBy: 'feature',
    nowMs: NOW_MS,
  });
  assert.equal(features.bars.length, 7);
  assert.equal(features.totalUnits, 4);
  assert.equal(features.breakdown[0]?.label, 'Dosya & Görsel Analizi');

  const limits = computeRollingWindowLimits({
    conversations,
    plan: 'free',
    resetHistory: [],
    groupBy: 'model',
    nowMs: NOW_MS,
  });
  assert.equal(limits.fiveHourUsed, 4);
  assert.equal(limits.weeklyUsed, 4);
  assert.equal(limits.fiveHourBreakdown[0]?.label, 'Gemini 4 Hydrogen');

  const tools = computeToolActivitySummary({
    conversations,
    range: '7g',
    nowMs: NOW_MS,
  });
  assert.equal(tools.totalCalls, 2);
  assert.match(tools.updatedAtUtcLabel, /UTC$/);

  const msgsByModel = computeMessageVolumeSeries({
    conversations,
    range: '7g',
    mode: 'model',
    nowMs: NOW_MS,
  });
  assert.equal(msgsByModel.totalMessages, 2);
  assert.equal(msgsByModel.primaryCount, 1);
  assert.equal(msgsByModel.secondaryCount, 1);
});
