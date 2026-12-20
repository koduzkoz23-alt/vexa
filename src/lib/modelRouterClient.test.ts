import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MODEL_ROUTER_TIERS,
  callModelRouter,
  formatModelRouterSystemLogError,
  isValidModelRouterMode,
  loadSelectedModelMode,
  normalizeModelRouterResponse,
} from './modelRouterClient.ts';

test('MODEL_ROUTER_TIERS exposes fast, balanced, and deep routing options', () => {
  assert.deepEqual(
    MODEL_ROUTER_TIERS.map((t) => t.id),
    ['fast', 'balanced', 'deep']
  );
  assert.equal(isValidModelRouterMode('balanced'), true);
  assert.equal(isValidModelRouterMode('unknown'), false);
  assert.equal(loadSelectedModelMode(), 'fast');
});

test('normalizeModelRouterResponse handles valid and error payloads', () => {
  const valid = normalizeModelRouterResponse({
    ok: true,
    provider: 'deepseek',
    model: 'deepseek-v4-pro',
    reply: 'Merhaba',
    error: null,
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.provider, 'deepseek');
  assert.equal(valid.model, 'deepseek-v4-pro');
  assert.equal(valid.reply, 'Merhaba');
  assert.equal(valid.error, null);

  const failed = normalizeModelRouterResponse(
    {
      ok: false,
      provider: null,
      model: null,
      reply: null,
      error: '[model_router][mode=deep] Primary(openai/gpt-6.3-astra) | Fallback(deepseek/deepseek-v4-pro)',
    },
    502
  );
  assert.equal(failed.ok, false);
  assert.equal(failed.provider, null);
  assert.match(failed.error ?? '', /\[model_router\]\[mode=deep\]/);
});

test('callModelRouter validates empty prompt and parses /model_router.php response', async () => {
  const emptyResult = await callModelRouter({ mode: 'fast', prompt: '   ' });
  assert.equal(emptyResult.ok, false);
  assert.match(emptyResult.error ?? '', /boş olamaz/);

  const originalFetch = globalThis.fetch;
  let capturedUrl = '';
  let capturedBody = '';

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedBody = typeof init?.body === 'string' ? init.body : '';
    return new Response(
      JSON.stringify({
        ok: true,
        provider: 'openai',
        model: 'gpt-6.3-astra',
        reply: 'Derin analiz tamamlandı.',
        error: null,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const res = await callModelRouter({ mode: 'deep', prompt: 'Mimariyi analiz et' });
    assert.equal(capturedUrl, '/model_router.php');
    assert.deepEqual(JSON.parse(capturedBody), {
      mode: 'deep',
      prompt: 'Mimariyi analiz et',
    });
    assert.equal(res.ok, true);
    assert.equal(res.provider, 'openai');
    assert.equal(res.model, 'gpt-6.3-astra');
    assert.equal(res.reply, 'Derin analiz tamamlandı.');

    const logEntry = formatModelRouterSystemLogError('balanced', {
      ok: false,
      provider: null,
      model: null,
      reply: null,
      error: '[model_router][mode=balanced] Timeout',
    });
    assert.equal(logEntry.source, 'api');
    assert.equal(logEntry.level, 'error');
    assert.match(logEntry.context, /endpoint=\/model_router\.php mode=balanced/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
