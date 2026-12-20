export type LibraryFileCategory = 'image' | 'pdf' | 'doc' | 'sheet' | 'slide';
export type LibraryItemSource = 'uploaded' | 'created' | 'site';

export function classifyFileCategory(name: string, mimeType = ''): LibraryFileCategory {
  const lowerName = name.toLocaleLowerCase('en-US');
  const lowerMime = mimeType.toLocaleLowerCase('en-US');

  if (lowerMime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/i.test(lowerName)) {
    return 'image';
  }
  if (lowerMime === 'application/pdf' || /\.pdf$/i.test(lowerName)) {
    return 'pdf';
  }
  if (
    lowerMime.includes('spreadsheet') ||
    lowerMime.includes('excel') ||
    lowerMime === 'text/csv' ||
    /\.(csv|tsv|xlsx?|ods|numbers)$/i.test(lowerName)
  ) {
    return 'sheet';
  }
  if (
    lowerMime.includes('presentation') ||
    lowerMime.includes('powerpoint') ||
    /\.(pptx?|odp|key)$/i.test(lowerName)
  ) {
    return 'slide';
  }
  return 'doc';
}

export function formatFileSizeTr(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0,1 KB';
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB`;
  }
  const kb = Math.max(0.1, bytes / 1024);
  if (kb < 100) {
    return `${kb.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} KB`;
  }
  return `${Math.round(kb).toLocaleString('tr-TR')} KB`;
}

const TR_MONTHS_SHORT = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

export function formatShortDateTr(input: number | string | undefined): string {
  if (input === undefined || input === '') return 'Bugün';
  if (typeof input === 'number') {
    const d = new Date(input);
    if (Number.isNaN(d.getTime())) return 'Bugün';
    return `${d.getDate()} ${TR_MONTHS_SHORT[d.getMonth()]}`;
  }
  const parsed = new Date(input);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getDate()} ${TR_MONTHS_SHORT[parsed.getMonth()]}`;
  }
  return input.slice(0, 14);
}

export interface FilterableLibraryEntry {
  id: string;
  name: string;
  category: LibraryFileCategory;
  source: LibraryItemSource;
  folderId?: string;
}

export interface LibraryFilterState {
  tab: 'recommended' | 'favorites' | 'folders' | 'images' | 'all';
  categoryFilter: LibraryFileCategory | 'all';
  sourceFilter: 'all' | 'uploaded' | 'created';
  selectedFolderId: string | null;
  favoriteIds: string[];
  query: string;
}

export function filterLibraryEntries<T extends FilterableLibraryEntry>(
  entries: T[],
  state: LibraryFilterState
): T[] {
  const q = state.query.trim().toLocaleLowerCase('tr-TR');
  const favSet = new Set(state.favoriteIds);

  return entries.filter((entry) => {
    if (state.tab === 'images' && entry.category !== 'image') return false;
    if (state.tab === 'favorites' && !favSet.has(entry.id)) return false;
    if (state.tab === 'folders' && state.selectedFolderId && entry.folderId !== state.selectedFolderId) {
      return false;
    }
    if (state.categoryFilter !== 'all' && entry.category !== state.categoryFilter) {
      return false;
    }
    if (state.sourceFilter !== 'all' && entry.source !== state.sourceFilter) {
      return false;
    }
    if (q && !entry.name.toLocaleLowerCase('tr-TR').includes(q)) {
      return false;
    }
    return true;
  });
}
