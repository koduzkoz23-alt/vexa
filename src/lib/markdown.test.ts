import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseMarkdownBlocks,
  stripMarkdownForSpeech,
  sanitizeExternalUrl,
} from './markdown';

test('sanitizeExternalUrl only permits http and https schemes', () => {
  assert.equal(sanitizeExternalUrl('https://vexa.ai'), 'https://vexa.ai/');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), null);
});

test('parseMarkdownBlocks parses headings, lists, bold text, and links safely', () => {
  const md = [
    '## Kara Delikler',
    'Daha fazla bilgi için [Yazıyı Oku](https://vexa.ai/2026/03/uzayin-gizemi-olan-kara-delikler.html) ve **olay ufku** kavramını incele.',
    '- Kütleçekim',
    '- Zaman bükülmesi',
  ].join('\n');

  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  if (blocks[1].type === 'paragraph') {
    assert.equal(blocks[1].segments.some((s) => s.type === 'link' && s.text === 'Yazıyı Oku'), true);
    assert.equal(blocks[1].segments.some((s) => s.type === 'bold' && s.text === 'olay ufku'), true);
  }
  assert.equal(blocks[2].type, 'ul');
});

test('stripMarkdownForSpeech removes markdown tokens and raw URLs for natural TTS', () => {
  const spoken = stripMarkdownForSpeech(
    '## Merhaba\n**Vexa** hakkında [Hakkımızda](https://vexa.ai) sayfasına bakabilirsiniz.'
  );
  assert.equal(spoken, 'Merhaba Vexa hakkında Hakkımızda sayfasına bakabilirsiniz.');
});

test('parseMarkdownBlocks handles horizontal rules and links inside italic wrappers', () => {
  const blocks = parseMarkdownBlocks(
    '*(Detaylı bilgi için [Hakkımızda](https://vexa.ai/p/hakkmzda.html) sayfasına bakın.)*\n---'
  );
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].type, 'paragraph');
  if (blocks[0].type === 'paragraph') {
    assert.equal(blocks[0].segments.some((s) => s.type === 'link' && s.text === 'Hakkımızda'), true);
  }
  assert.equal(blocks[1].type, 'hr');
});
