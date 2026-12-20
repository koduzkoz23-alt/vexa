import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyFileCategory,
  filterLibraryEntries,
  formatFileSizeTr,
  formatShortDateTr,
  type FilterableLibraryEntry,
} from './libraryHelpers.ts';

test('classifyFileCategory detects images, PDFs, sheets, slides, and docs', () => {
  assert.equal(classifyFileCategory('foto.png', 'image/png'), 'image');
  assert.equal(classifyFileCategory('rapor.pdf', 'application/pdf'), 'pdf');
  assert.equal(classifyFileCategory('tablo.csv', 'text/csv'), 'sheet');
  assert.equal(classifyFileCategory('sunum.pptx', ''), 'slide');
  assert.equal(classifyFileCategory('Yapıştırılan markdown.md', 'text/markdown'), 'doc');
});

test('formatFileSizeTr formats KB and MB with Turkish locale decimals', () => {
  assert.equal(formatFileSizeTr(13517), '13,2 KB');
  assert.equal(formatFileSizeTr(355 * 1024), '355 KB');
  assert.equal(formatFileSizeTr(1.27 * 1024 * 1024), '1,27 MB');
});

test('formatShortDateTr returns short Turkish day-month strings', () => {
  const ts = new Date(2026, 10, 25).getTime(); // Nov 25
  assert.equal(formatShortDateTr(ts), '25 Kas');
  assert.equal(formatShortDateTr(new Date(2026, 7, 28).getTime()), '28 Ağu');
});

test('filterLibraryEntries filters by tab, category, source, folder, and query', () => {
  const sample: FilterableLibraryEntry[] = [
    { id: '1', name: 'nebula.png', category: 'image', source: 'uploaded' },
    { id: '2', name: 'not.md', category: 'doc', source: 'created', folderId: 'f1' },
    { id: '3', name: 'cv.pdf', category: 'pdf', source: 'uploaded' },
    { id: '4', name: 'veri.csv', category: 'sheet', source: 'created' },
  ];

  assert.equal(
    filterLibraryEntries(sample, {
      tab: 'all',
      categoryFilter: 'pdf',
      sourceFilter: 'all',
      selectedFolderId: null,
      favoriteIds: [],
      query: '',
    }).length,
    1
  );

  assert.equal(
    filterLibraryEntries(sample, {
      tab: 'all',
      categoryFilter: 'all',
      sourceFilter: 'created',
      selectedFolderId: null,
      favoriteIds: [],
      query: '',
    }).length,
    2
  );

  assert.deepEqual(
    filterLibraryEntries(sample, {
      tab: 'favorites',
      categoryFilter: 'all',
      sourceFilter: 'all',
      selectedFolderId: null,
      favoriteIds: ['2'],
      query: 'not',
    }).map((x) => x.id),
    ['2']
  );
});
