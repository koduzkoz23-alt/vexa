import test from 'node:test';
import assert from 'node:assert/strict';
import {
  stripHtmlAndCode,
  extractLinksFromHtml,
  searchSiteDocuments,
  buildGroundingContext,
  type SiteDoc,
} from './siteCleaner';

test('stripHtmlAndCode removes style, script, comments, and leaked CSS blocks completely', () => {
  const dirty = `
    <!-- VEXA HAKKIMIZDA -->
    <style>
      .kz-wrap { --navy: #11243D; color: #354052; font-family: "Segoe UI", sans-serif; }
      @media (max-width: 768px) { .kz-wrap { padding: 12px; } }
    </style>
    <script>
      const x = document.querySelector('.kz-wrap');
      console.log('secret-noise');
    </script>
    <div class="kz-wrap">
      <h1>Vizyonumuz</h1>
      <p>Bilimi herkes için anlaşılır &amp; erişilebilir kılmak.</p>
      <p>Merak uyandıran araştırmalar üretiyoruz.</p>
    </div>
    .leaked-css { background: #000; display: flex; }
  `;

  const cleaned = stripHtmlAndCode(dirty);
  assert.equal(cleaned.includes('--navy'), false);
  assert.equal(cleaned.includes('secret-noise'), false);
  assert.equal(cleaned.includes('leaked-css'), false);
  assert.equal(cleaned.includes('Vizyonumuz'), true);
  assert.equal(cleaned.includes('Bilimi herkes için anlaşılır & erişilebilir kılmak.'), true);
  assert.equal(cleaned.includes('Merak uyandıran araştırmalar üretiyoruz.'), true);
});

test('stripHtmlAndCode handles truncated unclosed style tags safely', () => {
  const truncated = `<h1>Hakkımızda</h1><p>Vexa platformu.</p><style>.huge-css{color:red;`;
  const cleaned = stripHtmlAndCode(truncated);
  assert.equal(cleaned.includes('huge-css'), false);
  assert.equal(cleaned.includes('Vexa platformu.'), true);
});

test('extractLinksFromHtml extracts clean http/https links and blocks javascript URIs', () => {
  const html = `
    <nav>
      <a href="/p/hakkmzda.html">Hakkımızda</a>
      <a href="javascript:void(0)">Geçersiz</a>
      <a href="https://vexa.ai/p/vexa-ekibi.html">Kadromuz</a>
    </nav>
  `;
  const links = extractLinksFromHtml(html, 'https://vexa.ai');
  assert.equal(links.length, 2);
  assert.equal(links[0].url, 'https://vexa.ai/p/hakkmzda.html');
  assert.equal(links[1].text, 'Kadromuz');
});

test('searchSiteDocuments matches Turkish queries with diacritics normalization', () => {
  const docs: SiteDoc[] = [
    {
      id: '1',
      title: 'Hakkımızda',
      url: 'https://vexa.ai/p/hakkimizda.html',
      kind: 'page',
      content: 'Vexa vizyon ve misyon bildirgesi: bilimsel okuryazarlığı artırmak.',
      links: [],
    },
    {
      id: '2',
      title: 'Kara Delikler',
      url: 'https://vexa.ai/2026/03/kara-delikler.html',
      kind: 'post',
      content: 'Olay ufku ve kütleçekimsel tekillik üzerine kapsamlı inceleme.',
      links: [],
    },
  ];

  const visionResults = searchSiteDocuments(docs, 'Vizyonunuz ve misyonunuz nedir?');
  assert.equal(visionResults[0]?.id, '1');

  const blackHoleResults = searchSiteDocuments(docs, 'kara delik olay ufku');
  assert.equal(blackHoleResults[0]?.id, '2');
});

test('buildGroundingContext includes core institutional pages and extra notes', () => {
  const docs: SiteDoc[] = [
    {
      id: '1',
      title: 'Kadromuz',
      url: 'https://vexa.ai/p/vexa-ekibi.html',
      kind: 'page',
      content: 'Kurucu ekip ve editörler listesi.',
      links: [],
    },
    {
      id: '2',
      title: 'Entropi ve Evrenin Sonu',
      url: 'https://vexa.ai/2026/09/entropi.html',
      kind: 'post',
      content: 'Termodinamik ve ısı ölümü teorisi.',
      links: [],
    },
  ];

  const { matchedDocs, contextText } = buildGroundingContext(
    docs,
    'Entropi nedir?',
    'Yeni seminer tarihi: 20 Aralık 2026'
  );

  assert.equal(matchedDocs[0]?.id, '2');
  assert.equal(contextText.includes('Kadromuz'), true);
  assert.equal(contextText.includes('Yeni seminer tarihi: 20 Aralık 2026'), true);
});
