import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCATION_DATA_HANDLING_ROWS,
  SEARCH_MEMORY_REWRITE_EXAMPLES,
  WEB_SEARCH_GUIDE_FAQS,
  WEB_SEARCH_GUIDE_TOC,
} from './webSearchLocationGuide.ts';

test('WEB_SEARCH_GUIDE_TOC includes bellek-ve-arama and konum anchors in order', () => {
  assert.equal(WEB_SEARCH_GUIDE_TOC.length, 7);
  const ids = WEB_SEARCH_GUIDE_TOC.map((item) => item.id);
  assert.deepEqual(ids, [
    'genel-bakis',
    'paylasilan-bilgiler',
    'bellek-ve-arama',
    'konum',
    'konum-yonetimi',
    'yerel-sonuclar',
    'sss',
  ]);
});

test('LOCATION_DATA_HANDLING_ROWS covers query, memory context, general location, precise location, and IP exclusion', () => {
  assert.equal(LOCATION_DATA_HANDLING_ROWS.length, 5);
  const rawIpRow = LOCATION_DATA_HANDLING_ROWS.find((row) => row.id === 'raw-ip-identity');
  assert.ok(rawIpRow);
  assert.equal(rawIpRow.sharedWithProviders, false);

  const memoryRow = LOCATION_DATA_HANDLING_ROWS.find(
    (row) => row.id === 'memory-query-context'
  );
  assert.ok(memoryRow);
  assert.equal(memoryRow.sharedWithProviders, true);
});

test('SEARCH_MEMORY_REWRITE_EXAMPLES distinguishes memory-enabled vs non-personalized queries', () => {
  assert.ok(SEARCH_MEMORY_REWRITE_EXAMPLES.length >= 2);
  for (const ex of SEARCH_MEMORY_REWRITE_EXAMPLES) {
    assert.notEqual(ex.queryWithMemory, ex.queryWithoutMemory);
    assert.ok(ex.memorySignal.length > 0);
  }
});

test('WEB_SEARCH_GUIDE_FAQS and data rows use clean Vexa branding only', () => {
  const combined = JSON.stringify({
    WEB_SEARCH_GUIDE_TOC,
    LOCATION_DATA_HANDLING_ROWS,
    SEARCH_MEMORY_REWRITE_EXAMPLES,
    WEB_SEARCH_GUIDE_FAQS,
  });
  assert.equal(/chatgpt|openai|bing/i.test(combined), false);
  assert.match(combined, /Bellek/);
});
