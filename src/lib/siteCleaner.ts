export interface SiteLink {
  text: string;
  url: string;
}

export interface SiteDoc {
  id: string;
  title: string;
  url: string;
  kind: 'page' | 'post' | 'home';
  publishedAt?: string;
  updatedAt?: string;
  content: string;
  links: SiteLink[];
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  hellip: '...',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  bull: '•',
  middot: '·',
  copy: '©',
  reg: '®',
  deg: '°',
  times: '×',
  divide: '÷',
  plusmn: '±',
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : match;
    }
    if (entity.startsWith('#')) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : match;
    }
    const lower = entity.toLowerCase();
    return lower in NAMED_ENTITIES ? NAMED_ENTITIES[lower] : match;
  });
}

function removeCssRuleBlocks(input: string): string {
  let out = input;

  // Remove @media / @keyframes / @supports / @font-face nested blocks
  for (let pass = 0; pass < 3; pass++) {
    out = out.replace(
      /@(?:media|keyframes|supports|font-face|layer|-webkit-keyframes)[^{]*\{(?:[^{}]*|\{[^{}]*\})*\}/gi,
      ' '
    );
  }

  // Remove CSS selector rule blocks like .vx-wrap{...}, :root{...}, #nav a:hover{...}, body, html{...}
  out = out.replace(
    /(?:^|[\n\r\s}])(?::root|::?(?:before|after)|[.#][a-zA-Z_-][\w-]*(?:[\s>+~,:.*[\]="\w-])*|(?:html|body|h[1-6]|p|a|ul|ol|li|div|span|img|table|tr|td|th|button|input)\b(?:[\s>+~,:.*[\]="\w-])*)\s*\{[^{}]{0,4000}\}/g,
    ' '
  );

  // Remove truncated trailing CSS rule if feed content was cut mid-style
  out = out.replace(/(?:\.[a-zA-Z_-][\w-]*|@media|:root)[^{}\n]*\{[^}]*$/g, ' ');

  return out;
}

export function stripHtmlAndCode(rawHtml: string): string {
  if (!rawHtml) return '';

  let text = rawHtml;

  // 1. Remove HTML comments (including unclosed trailing comments)
  text = text.replace(/<!--[\s\S]*?(?:-->|$)/g, ' ');

  // 2. Remove <style>, <script>, <noscript>, <svg>, <template>, <iframe> blocks (and unclosed trailing ones)
  text = text.replace(/<style\b[^>]*>[\s\S]*?(?:<\/style>|$)/gi, ' ');
  text = text.replace(/<script\b[^>]*>[\s\S]*?(?:<\/script>|$)/gi, ' ');
  text = text.replace(/<noscript\b[^>]*>[\s\S]*?(?:<\/noscript>|$)/gi, ' ');
  text = text.replace(/<svg\b[^>]*>[\s\S]*?(?:<\/svg>|$)/gi, ' ');
  text = text.replace(/<template\b[^>]*>[\s\S]*?(?:<\/template>|$)/gi, ' ');
  text = text.replace(/<iframe\b[^>]*>[\s\S]*?(?:<\/iframe>|$)/gi, ' ');

  // 3. Remove any CSS blocks that leaked outside <style> tags
  text = removeCssRuleBlocks(text);

  // 4. Preserve readable paragraph/line breaks before stripping tags
  text = text.replace(/<(?:br|hr)\s*\/?>/gi, '\n');
  text = text.replace(/<\/(?:p|div|section|article|header|footer|aside|li|tr|h[1-6]|blockquote)>/gi, '\n');
  text = text.replace(/<(?:li|h[1-6])\b[^>]*>/gi, '\n');

  // 5. Strip all remaining HTML tags (including truncated trailing '<...')
  text = text.replace(/<[^>]+>/g, ' ');
  text = text.replace(/<[^>]*$/g, ' ');

  // 6. Decode HTML entities
  text = decodeHtmlEntities(text);

  // 7. Second pass to strip any CSS/JS code blocks revealed after entity decoding
  text = removeCssRuleBlocks(text);

  // 8. Clean lines that are purely CSS declarations or JS boilerplate
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => {
      if (!line) return false;
      if (/^(?:--[\w-]+|box-sizing|font-family|background(?:-color)?|margin|padding|border(?:-radius)?|display|position|z-index|grid-template|flex-direction)\s*:[^;]+;?$/i.test(line)) {
        return false;
      }
      if (/^(?:const|let|var)\s+\w+\s*=\s*document\./i.test(line)) {
        return false;
      }
      return true;
    });

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function extractTitleFromHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  const h1Match = rawHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match) {
    const cleaned = stripHtmlAndCode(h1Match[1]).replace(/\s+/g, ' ').trim();
    if (cleaned) return cleaned;
  }
  const titleMatch = rawHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) {
    const cleaned = stripHtmlAndCode(titleMatch[1]).replace(/\s+/g, ' ').trim();
    if (cleaned) return cleaned;
  }
  return '';
}

export function extractLinksFromHtml(rawHtml: string, baseUrl: string): SiteLink[] {
  if (!rawHtml) return [];
  const seen = new Set<string>();
  const links: SiteLink[] = [];
  const regex = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(rawHtml)) !== null) {
    const rawHref = match[1].trim();
    if (!rawHref || rawHref.startsWith('#') || /^javascript:/i.test(rawHref) || /^data:/i.test(rawHref)) {
      continue;
    }

    let resolvedUrl: string;
    try {
      const parsed = new URL(rawHref, baseUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      parsed.hash = '';
      resolvedUrl = parsed.toString();
    } catch {
      continue;
    }

    if (seen.has(resolvedUrl)) continue;
    const text = stripHtmlAndCode(match[2]).replace(/\s+/g, ' ').trim();
    if (!text || text.length < 2) continue;

    seen.add(resolvedUrl);
    links.push({ text: text.slice(0, 120), url: resolvedUrl });
  }

  return links;
}

const TURKISH_ASCII_MAP: Record<string, string> = {
  ç: 'c',
  ğ: 'g',
  ı: 'i',
  İ: 'i',
  ö: 'o',
  ş: 's',
  ü: 'u',
  â: 'a',
  î: 'i',
  û: 'u',
};

export function normalizeTurkishForSearch(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıİöşüâîû]/g, (ch) => TURKISH_ASCII_MAP[ch] ?? ch)
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TURKISH_STOP_WORDS = new Set([
  've',
  'veya',
  'ile',
  'icin',
  'bu',
  'su',
  'o',
  'bir',
  'da',
  'de',
  'mi',
  'mu',
  'ne',
  'nedir',
  'kimdir',
  'nasil',
  'neler',
  'hakkinda',
  'uzerine',
  'gibi',
  'kadar',
  'olan',
  'var',
  'yok',
  'miyim',
  'misin',
  'sitede',
  'sitenizde',
  'vexa',
  'zihin',
]);

export function tokenizeSearchQuery(query: string): string[] {
  const normalized = normalizeTurkishForSearch(query);
  if (!normalized) return [];
  const words = normalized.split(' ').filter((w) => w.length >= 2 && !TURKISH_STOP_WORDS.has(w));
  if (words.length > 0) return Array.from(new Set(words));
  return Array.from(new Set(normalized.split(' ').filter((w) => w.length >= 2)));
}

export function searchSiteDocuments(docs: SiteDoc[], query: string, limit = 8): SiteDoc[] {
  if (!docs.length) return [];
  const normalizedQuery = normalizeTurkishForSearch(query);
  const tokens = tokenizeSearchQuery(query);

  if (!tokens.length && !normalizedQuery) {
    return docs.slice(0, limit);
  }

  const scored = docs.map((doc) => {
    const titleNorm = normalizeTurkishForSearch(doc.title);
    const urlNorm = normalizeTurkishForSearch(doc.url);
    const contentNorm = normalizeTurkishForSearch(doc.content);
    const linksNorm = normalizeTurkishForSearch(doc.links.map((l) => l.text).join(' '));

    let score = 0;

    if (normalizedQuery.length >= 4 && titleNorm.includes(normalizedQuery)) {
      score += 40;
    }
    if (normalizedQuery.length >= 4 && contentNorm.includes(normalizedQuery)) {
      score += 20;
    }

    for (const token of tokens) {
      if (titleNorm.includes(token)) score += 16;
      if (urlNorm.includes(token)) score += 10;
      if (linksNorm.includes(token)) score += 6;

      // Count bounded occurrences in content
      let idx = 0;
      let hits = 0;
      while (hits < 8) {
        const found = contentNorm.indexOf(token, idx);
        if (found === -1) break;
        hits++;
        idx = found + token.length;
      }
      score += hits * 3;
    }

    if (doc.kind === 'page') score += 2;

    return { doc, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.doc);
}

const CORE_PAGE_PATTERNS = [
  'hakkimizda',
  'kadro',
  'ekibimiz',
  'iletisim',
  'topluluk',
  'vizyon',
  'misyon',
  'deger',
  'sehmus',
];

export function isCoreInstitutionalDoc(doc: SiteDoc): boolean {
  if (doc.kind === 'home') return true;
  if (doc.kind !== 'page') return false;
  const hay = normalizeTurkishForSearch(`${doc.title} ${doc.url}`);
  return CORE_PAGE_PATTERNS.some((pattern) => hay.includes(pattern));
}

export function buildGroundingContext(
  docs: SiteDoc[],
  query: string,
  extraNotes?: string
): { matchedDocs: SiteDoc[]; contextText: string } {
  const searched = searchSiteDocuments(docs, query, 8);
  const coreDocs = docs.filter(isCoreInstitutionalDoc);

  const selectedMap = new Map<string, SiteDoc>();
  for (const doc of searched) {
    selectedMap.set(doc.url, doc);
  }
  for (const doc of coreDocs) {
    if (!selectedMap.has(doc.url)) {
      selectedMap.set(doc.url, doc);
    }
  }

  // Also provide a compact index of all article titles & URLs so the assistant knows what exists
  const allArticleIndex = docs
    .filter((d) => d.kind === 'post')
    .map((d) => `- ${d.title || d.url} (${d.url})`)
    .join('\n');

  const selectedDocs = Array.from(selectedMap.values());
  const sections: string[] = [];
  let totalChars = 0;
  const maxContextChars = 28000;

  for (const doc of selectedDocs) {
    const snippetLimit = doc.kind === 'page' ? 4500 : 3200;
    const body = doc.content.slice(0, snippetLimit);
    const linkList = doc.links
      .slice(0, 12)
      .map((l) => `  * ${l.text}: ${l.url}`)
      .join('\n');

    const block = [
      `### ${doc.title || 'Sayfa'} (${doc.kind === 'page' ? 'Sayfa' : doc.kind === 'home' ? 'Ana Sayfa' : 'Yazı'})`,
      `URL: ${doc.url}`,
      doc.publishedAt ? `Tarih: ${doc.publishedAt}` : '',
      body ? `İçerik:\n${body}` : '',
      linkList ? `Bağlantılar:\n${linkList}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    if (totalChars + block.length > maxContextChars && sections.length >= 2) {
      break;
    }
    sections.push(block);
    totalChars += block.length;
  }

  const parts: string[] = [];
  if (sections.length > 0) {
    parts.push(`=== VEXA BİLGİ TABANI İÇERİĞİ ===\n\n${sections.join('\n\n---\n\n')}`);
  }
  if (allArticleIndex) {
    parts.push(`=== SİTEDEKİ TÜM YAZI BAŞLIKLARI VE BAĞLANTILARI ===\n${allArticleIndex}`);
  }
  if (extraNotes && extraNotes.trim()) {
    parts.push(`=== KULLANICI TARAFINDAN EKLENEN EK SİTE NOTLARI ===\n${extraNotes.trim()}`);
  }

  return {
    matchedDocs: searched.length > 0 ? searched.slice(0, 5) : selectedDocs.slice(0, 4),
    contextText: parts.join('\n\n'),
  };
}
