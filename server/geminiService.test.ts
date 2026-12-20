import assert from 'node:assert/strict';
import test from 'node:test';
import {
  attachmentsToContentBlocks,
  buildInteractionInputSteps,
  extractJsonObjectText,
  FAST_MODEL_NAME,
  mapGeminiErrorToTurkish,
  MODEL_NAME,
  resolveChatExecutionProfile,
} from './geminiService.ts';

test('MODEL_NAME uses gemini-4-hydrogen and FAST_MODEL_NAME uses gemini-3.5-flash-lite', () => {
  assert.equal(MODEL_NAME, 'gemini-4-hydrogen');
  assert.equal(FAST_MODEL_NAME, 'gemini-3.5-flash-lite');
});

test('resolveChatExecutionProfile chooses minimal-latency flash-lite for fast mode and appropriate levels for balanced/deep', () => {
  assert.deepEqual(
    resolveChatExecutionProfile({
      thinkingMode: 'fast',
      modelMode: 'fast',
      higherReasoningEnabled: true,
      queryText: 'Kuantum fiziğini açıkla ve karşılaştır',
      hasAttachments: false,
    }),
    { model: FAST_MODEL_NAME, thinkingLevel: 'minimal', conciseMode: true }
  );

  assert.deepEqual(
    resolveChatExecutionProfile({
      thinkingMode: 'fast',
      modelMode: 'balanced',
      queryText: 'React bileşeni yaz',
      hasAttachments: false,
    }),
    { model: MODEL_NAME, thinkingLevel: 'low', conciseMode: false }
  );

  assert.deepEqual(
    resolveChatExecutionProfile({
      thinkingMode: 'deep',
      modelMode: 'deep',
      queryText: 'Mimari analiz',
      hasAttachments: false,
    }),
    { model: MODEL_NAME, thinkingLevel: 'high', conciseMode: false }
  );
});

test('attachmentsToContentBlocks maps text, images, PDFs, audio, and video properly', () => {
  const blocks = attachmentsToContentBlocks([
    {
      id: '1',
      name: 'notlar.txt',
      mimeType: 'text/plain',
      size: 12,
      kind: 'file',
      textContent: 'Kara delik notları',
    },
    {
      id: '2',
      name: 'nebula.jpg',
      mimeType: 'image/jpg',
      size: 1024,
      kind: 'image',
      base64Data: 'QUJD',
    },
    {
      id: '3',
      name: 'makale.pdf',
      mimeType: 'application/pdf',
      size: 2048,
      kind: 'file',
      base64Data: 'UERG',
    },
    {
      id: '4',
      name: 'ses.mp3',
      mimeType: 'audio/mpeg',
      size: 4096,
      kind: 'file',
      base64Data: 'TVAz',
    },
  ]);

  assert.equal(blocks.length, 4);
  assert.equal(blocks[0].type, 'text');
  assert.deepEqual(blocks[1], {
    type: 'image',
    mime_type: 'image/jpeg',
    data: 'QUJD',
  });
  assert.deepEqual(blocks[2], {
    type: 'document',
    mime_type: 'application/pdf',
    data: 'UERG',
  });
  assert.deepEqual(blocks[3], {
    type: 'audio',
    mime_type: 'audio/mpeg',
    data: 'TVAz',
  });
});

test('buildInteractionInputSteps converts user and assistant turns into Interactions API steps', () => {
  const steps = buildInteractionInputSteps([
    { role: 'user', content: 'Merhaba' },
    { role: 'assistant', content: '' },
    { role: 'assistant', content: 'Merhaba! Nasıl yardımcı olabilirim?' },
    {
      role: 'user',
      content: '',
      attachments: [
        {
          id: 'att-1',
          name: 'not.txt',
          mimeType: 'text/plain',
          size: 5,
          kind: 'file',
          textContent: 'Evren',
        },
      ],
    },
  ]);

  assert.equal(steps.length, 3);
  assert.equal(steps[0].type, 'user_input');
  assert.equal(steps[1].type, 'model_output');
  assert.equal(steps[2].type, 'user_input');
  assert.equal(steps[2].content.length, 2);
});

test('extractJsonObjectText strips markdown code fences cleanly', () => {
  const raw = '```json\n{"name":"Nova","tagline":"Yıldız rehberi"}\n```';
  assert.equal(
    extractJsonObjectText(raw),
    '{"name":"Nova","tagline":"Yıldız rehberi"}'
  );
});

test('mapGeminiErrorToTurkish handles missing key, invalid key, quota, and model errors', () => {
  assert.match(
    mapGeminiErrorToTurkish(new Error('MISSING_API_KEY')),
    /GEMINI_API_KEY/
  );
  assert.match(
    mapGeminiErrorToTurkish(new Error('API_KEY_INVALID')),
    /geçersiz veya yetkisiz/
  );
  assert.match(
    mapGeminiErrorToTurkish(new Error('RESOURCE_EXHAUSTED 429')),
    /kotası dolu/
  );
  assert.match(
    mapGeminiErrorToTurkish(new Error('NOT_FOUND 404')),
    /modeline erişilemedi/
  );
});
