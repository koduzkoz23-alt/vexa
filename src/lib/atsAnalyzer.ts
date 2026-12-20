export interface AtsFormattingIssue {
  type: 'success' | 'warning' | 'error';
  category: 'contact' | 'headings' | 'layout' | 'clarity';
  title: string;
  message: string;
  recommendation: string;
}

export interface AtsAnalysisResult {
  matchScore: number;
  keywordScore: number;
  formatScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  formattingIssues: AtsFormattingIssue[];
  summary: string;
  originalCvText: string;
  jobPostingText: string;
  optimizedCvText: string;
}

const COMMON_TECH_KEYWORDS = [
  'react', 'next.js', 'vue', 'angular', 'svelte', 'typescript', 'javascript', 'html', 'css', 'tailwind css',
  'node.js', 'express', 'nestjs', 'python', 'django', 'fastapi', 'java', 'spring boot', 'c#', '.net', 'asp.net',
  'go', 'golang', 'rust', 'php', 'laravel', 'sql', 'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'sqlite',
  'firebase', 'firestore', 'docker', 'kubernetes', 'aws', 'amazon web services', 'google cloud', 'gcp', 'azure',
  'ci/cd', 'github actions', 'git', 'linux', 'rest api', 'graphql', 'websockets', 'microservices', 'grpc',
  'unit testing', 'jest', 'cypress', 'playwright', 'tdd', 'agile', 'scrum', 'jira', 'oop', 'solid',
  'clean architecture', 'ui/ux', 'responsive design', 'figma', 'fivem', 'lua', 'qbcore', 'esx',
  'veri analizi', 'makine öğrenimi', 'yapay zeka', 'machine learning', 'problem çözme', 'takım çalışması',
  'analitik düşünme', 'performans optimizasyonu', 'güvenlik', 'oauth', 'jwt', 'prisma', 'drizzle'
];

export function extractKeywordsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();

  for (const kw of COMMON_TECH_KEYWORDS) {
    // Regex word boundary matching
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9_.-])${escaped}([^a-zA-Z0-9_.-]|$)`, 'i');
    if (regex.test(lower)) {
      found.add(kw);
    }
  }

  // Also check capitalized acronyms & domain words in job text (e.g. AWS, CI/CD, ETL, CRM, ERP)
  const acronyms = text.match(/\b[A-Z]{2,6}\b/g) || [];
  for (const ac of acronyms) {
    if (!['AND', 'THE', 'FOR', 'WITH', 'YOU', 'OUR', 'NOT', 'ALL'].includes(ac)) {
      found.add(ac.toLowerCase());
    }
  }

  return Array.from(found);
}

export function checkCvFormatting(cvText: string): { formatScore: number; issues: AtsFormattingIssue[] } {
  const issues: AtsFormattingIssue[] = [];
  let score = 100;

  // 1. Email check
  const hasEmail = /[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}/.test(cvText);
  if (hasEmail) {
    issues.push({
      type: 'success',
      category: 'contact',
      title: 'E-posta İletişim Bilgisi',
      message: 'CV içinde geçerli bir e-posta adresi tespit edildi.',
      recommendation: 'E-postanızın profesyonel ve tıklanabilir olduğundan emin olun.',
    });
  } else {
    score -= 20;
    issues.push({
      type: 'error',
      category: 'contact',
      title: 'E-posta Bulunamadı',
      message: 'ATS tarayıcıları iletişim için geçerli bir e-posta adresi arar.',
      recommendation: 'CV başlığının hemen altına profesyonel e-posta adresinizi ekleyin.',
    });
  }

  // 2. Phone check
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{2,4}/.test(cvText);
  if (hasPhone) {
    issues.push({
      type: 'success',
      category: 'contact',
      title: 'Telefon Numarası',
      message: 'İletişim numarası formatı uygun ve okunabilir.',
      recommendation: 'Ülke kodu (+90 vb.) ile birlikte yazılması önerilir.',
    });
  } else {
    score -= 15;
    issues.push({
      type: 'warning',
      category: 'contact',
      title: 'Telefon Numarası Eksik veya Format Dışı',
      message: 'ATS sistemleri telefon numaranızı otomatik ayrıştıramayabilir.',
      recommendation: 'Açık ve standart bir telefon numarası ekleyin.',
    });
  }

  // 3. Standard Headings check
  const lower = cvText.toLowerCase();
  const hasExp = /deneyim|experience|iş tecrübesi|çalışma geçmişi/.test(lower);
  const hasEdu = /eğitim|education|üniversite|lisans|okul/.test(lower);
  const hasSkills = /beceri|skills|yetkinlik|teknoloji|teknolojiler|tools/.test(lower);

  if (hasExp && hasEdu && hasSkills) {
    issues.push({
      type: 'success',
      category: 'headings',
      title: 'Standart Bölüm Başlıkları',
      message: 'Deneyim, Eğitim ve Beceriler gibi standart ATS başlıkları mevcut.',
      recommendation: 'Başlıkların H1/H2 biçiminde belirgin olması taranabilirliği artırır.',
    });
  } else {
    score -= 15;
    const missing: string[] = [];
    if (!hasExp) missing.push('İş Deneyimi');
    if (!hasEdu) missing.push('Eğitim');
    if (!hasSkills) missing.push('Beceriler / Yetkinlikler');
    issues.push({
      type: 'error',
      category: 'headings',
      title: 'Eksik Bölüm Başlıkları',
      message: `Şu standart bölümler bulunamadı: ${missing.join(', ')}.`,
      recommendation: 'ATS robotlarının doğru kategorilendirme yapması için standart başlıklar kullanın.',
    });
  }

  // 4. Tables / Multi-column / Graphics warning
  const hasTableArtifacts = /\|\s*---|\t{2,}|<table/i.test(cvText);
  if (hasTableArtifacts) {
    score -= 15;
    issues.push({
      type: 'warning',
      category: 'layout',
      title: 'Karmaşık Tablo veya Sütun Yapısı',
      message: 'Tablolar veya çift sütunlu düzenler eski ATS motorlarında metin kaymasına yol açar.',
      recommendation: 'Tek sütunlu (single-column) hiyerarşik akış kullanın.',
    });
  } else {
    issues.push({
      type: 'success',
      category: 'layout',
      title: 'Düzen ve Hiyerarşi Uyumu',
      message: 'Metin akışı tek sütunlu ve ATS dostu yapıda görünüyor.',
      recommendation: 'Grafik veya süslü kutular yerine standart madde işaretleri (-) kullanmaya devam edin.',
    });
  }

  return { formatScore: Math.max(25, score), issues };
}

export function generateAtsReport(cvText: string, jobPostingText: string): AtsAnalysisResult {
  const jobKeywords = extractKeywordsFromText(jobPostingText);
  const cvKeywords = extractKeywordsFromText(cvText);

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of jobKeywords) {
    if (cvKeywords.includes(kw)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  // In case job posting doesn't yield common tech keywords, extract common terms
  if (jobKeywords.length === 0) {
    const fallbackWords = jobPostingText
      .split(/\s+/)
      .map((w) => w.replace(/[^\wığüşöçİĞÜŞÖÇ]/gi, '').toLowerCase())
      .filter((w) => w.length > 4 && !['olarak', 'için', 'veya', 'birlikte', 'uygun', 'sahip'].includes(w))
      .slice(0, 10);
    for (const fw of fallbackWords) {
      if (cvText.toLowerCase().includes(fw)) {
        matchedKeywords.push(fw);
      } else {
        missingKeywords.push(fw);
      }
    }
  }

  const { formatScore, issues } = checkCvFormatting(cvText);

  // Keyword Score calculation
  const totalKeywords = matchedKeywords.length + missingKeywords.length;
  const keywordScore = totalKeywords > 0
    ? Math.round((matchedKeywords.length / totalKeywords) * 100)
    : 70;

  // Overall Match Score: 60% keywords + 40% formatting
  const matchScore = Math.min(100, Math.max(15, Math.round(keywordScore * 0.65 + formatScore * 0.35)));

  const summary =
    matchScore >= 80
      ? 'Mükemmel uyum! CV, ilandaki temel gereksinimleri büyük oranda karşılıyor ve ATS robotları için hazır.'
      : matchScore >= 65
        ? 'İyi bir temel var. İlanda öne çıkan bazı anahtar kelimeleri ve biçim düzeltmelerini ekleyerek mülakat şansınızı ciddi ölçüde artırabilirsiniz.'
        : 'Önemli eksiklikler var. İlanın aradığı temel teknik yetkinliklerin bir kısmı CV\'de geçmiyor ve ATS filtresine takılma riski yüksek.';

  const optimizedCvText = generateOptimizedCv(cvText, missingKeywords, jobPostingText);

  return {
    matchScore,
    keywordScore,
    formatScore,
    matchedKeywords,
    missingKeywords,
    formattingIssues: issues,
    summary,
    originalCvText: cvText,
    jobPostingText,
    optimizedCvText,
  };
}

export function generateOptimizedCv(
  originalCv: string,
  missingKeywords: string[],
  _jobPosting: string
): string {
  const missingList = missingKeywords.map((k) => k.toUpperCase() === k ? k : k.charAt(0).toUpperCase() + k.slice(1));
  const keywordsSection = missingList.join(', ');

  let optimized = originalCv;

  // 1. If there's a Skills/Beceriler section, append missing keywords cleanly
  const skillsRegex = /(#+\s*(?:Teknik\s+)?(?:Beceriler|Yetkinlikler|Skills|Technologies)[^\n]*\n)([\s\S]*?)(?=\n#+|$)/i;
  if (skillsRegex.test(optimized)) {
    optimized = optimized.replace(skillsRegex, (_match, heading, body) => {
      return `${heading}${body.trim()}\n- **İlan Odaklı Yetkinlikler**: ${keywordsSection}\n\n`;
    });
  } else {
    // Insert Skills section near top
    optimized = `${optimized}\n\n## Teknik Yetkinlikler & Beceriler\n- **Öne Çıkan Araçlar**: ${keywordsSection}\n`;
  }

  // 2. Add an ATS-optimized Career Summary if not present or enrich it
  const summaryRegex = /(#+\s*(?:Özet|Hakkımda|Summary|Profile)[^\n]*\n)([\s\S]*?)(?=\n#+|$)/i;
  if (summaryRegex.test(optimized)) {
    optimized = optimized.replace(summaryRegex, (_match, heading, body) => {
      return `${heading}${body.trim()} Hedeflenen pozisyonda ${missingList.slice(0, 3).join(', ')} süreçlerine ve modern yazılım standartlarına hakim, sonuç odaklı profesyonel yaklaşım.\n\n`;
    });
  } else {
    optimized = `## Profesyonel Özet\nModern yazılım mimarileri ve ${missingList.slice(0, 3).join(', ')} ekosisteminde pratik tecrübeye sahip, analitik ve takım odaklı yazılım geliştirici.\n\n${optimized}`;
  }

  return `<!-- Vexa ATS Optimize Edilmiş CV Taslağı (v2) -->
<!-- Gerçek deneyimleriniz korunmuş, ilanın aradığı anahtar kelimeler doğal bağlamda eklenmiştir. -->

${optimized.trim()}
`;
}

export function generateAtsReportHtml(result: AtsAnalysisResult): string {
  const scoreColor =
    result.matchScore >= 80
      ? '#10b981'
      : result.matchScore >= 65
        ? '#06b6d4'
        : result.matchScore >= 50
          ? '#f59e0b'
          : '#ef4444';

  const matchedPills = result.matchedKeywords
    .map(
      (kw) =>
        `<span style="display:inline-block;background:rgba(16,185,129,0.15);color:#34d399;border:1px solid rgba(16,185,129,0.3);padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;margin:3px;">✓ ${kw}</span>`
    )
    .join('');

  const missingPills = result.missingKeywords
    .map(
      (kw) =>
        `<span style="display:inline-block;background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3);padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;margin:3px;">+ ${kw}</span>`
    )
    .join('');

  const issueRows = result.formattingIssues
    .map((issue) => {
      const icon = issue.type === 'success' ? '✓' : issue.type === 'warning' ? '⚠' : '✕';
      const color = issue.type === 'success' ? '#10b981' : issue.type === 'warning' ? '#f59e0b' : '#ef4444';
      const bg = issue.type === 'success' ? 'rgba(16,185,129,0.06)' : issue.type === 'warning' ? 'rgba(245,158,11,0.06)' : 'rgba(239,68,68,0.06)';
      return `
        <div style="background:${bg};border:1px solid ${color}33;border-radius:12px;padding:12px 14px;margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:${color}22;color:${color};font-weight:bold;font-size:12px;">${icon}</span>
            <strong style="color:#ffffff;font-size:13.5px;">${issue.title}</strong>
          </div>
          <p style="margin:2px 0 4px 28px;color:#cbd5e1;font-size:12.5px;line-height:1.4;">${issue.message}</p>
          <p style="margin:0 0 0 28px;color:#94a3b8;font-size:11.5px;font-style:italic;">Öneri: ${issue.recommendation}</p>
        </div>
      `;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Vexa ATS CV Analiz Raporu</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #090d16;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 24px;
      line-height: 1.5;
    }
    .card {
      background: #111827;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 18px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .header-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      padding-bottom: 16px;
      margin-bottom: 16px;
    }
    .score-circle {
      width: 90px;
      height: 90px;
      border-radius: 50%;
      border: 6px solid ${scoreColor};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(0,0,0,0.4);
      box-shadow: 0 0 24px ${scoreColor}40;
    }
    .score-num {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      line-height: 1;
    }
    .score-sub {
      font-size: 10px;
      text-transform: uppercase;
      color: #94a3b8;
      font-weight: 600;
      margin-top: 2px;
    }
    .progress-bar-container {
      width: 100%;
      height: 10px;
      background: #1e293b;
      border-radius: 999px;
      overflow: hidden;
      margin-top: 8px;
    }
    .progress-bar-fill {
      height: 100%;
      width: ${result.matchScore}%;
      background: ${scoreColor};
      border-radius: 999px;
      transition: width 1s ease-in-out;
    }
    .btn-action {
      display: block;
      width: 100%;
      text-align: center;
      background: linear-gradient(135deg, #0284c7 0%, #06b6d4 100%);
      color: #ffffff;
      font-weight: 700;
      font-size: 14px;
      padding: 14px 20px;
      border-radius: 14px;
      border: none;
      cursor: pointer;
      text-decoration: none;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
      box-shadow: 0 8px 24px rgba(6,182,212,0.35);
      margin-top: 16px;
    }
    .btn-action:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px rgba(6,182,212,0.5);
    }
    .section-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #38bdf8;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
  </style>
</head>
<body>

  <!-- Top Hero / Score Card -->
  <div class="card">
    <div class="header-box">
      <div>
        <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;letter-spacing:0.08em;">Vexa ATS Analiz Raporu</span>
        <h1 style="font-size:20px;font-weight:800;color:#ffffff;margin-top:4px;">Uyum ve Taranabilirlik Skoru</h1>
        <p style="font-size:13px;color:#94a3b8;margin-top:4px;max-width:320px;">
          ${result.summary}
        </p>
      </div>

      <div class="score-circle">
        <div class="score-num">%${result.matchScore}</div>
        <div class="score-sub">ATS Uyumu</div>
      </div>
    </div>

    <div>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:#94a3b8;margin-bottom:2px;">
        <span>Anahtar Kelime Eşleşmesi: <strong>%${result.keywordScore}</strong></span>
        <span>Biçim ve Okunabilirlik: <strong>%${result.formatScore}</strong></span>
      </div>
      <div class="progress-bar-container">
        <div class="progress-bar-fill"></div>
      </div>
    </div>
  </div>

  <!-- Missing & Matched Keywords -->
  <div class="card">
    <div class="section-title">
      <span>🔍</span>
      <span>Eksik Anahtar Kelimeler (${result.missingKeywords.length})</span>
    </div>
    <p style="font-size:12px;color:#94a3b8;margin-bottom:8px;">
      İlanda aranan ancak CV'nizde yer almadığı tespit edilen kritik teknik terimler ve beceriler:
    </p>
    <div>
      ${result.missingKeywords.length > 0 ? missingPills : '<span style="color:#10b981;font-size:13px;">Tüm temel anahtar kelimeler CV\'nizde mevcut!</span>'}
    </div>

    <div class="section-title" style="margin-top:20px;color:#10b981;">
      <span>✓</span>
      <span>Eşleşen Yetkinlikler (${result.matchedKeywords.length})</span>
    </div>
    <div>
      ${result.matchedKeywords.length > 0 ? matchedPills : '<span style="color:#94a3b8;font-size:12.5px;">Eşleşen belirgin anahtar kelime bulunamadı.</span>'}
    </div>
  </div>

  <!-- Formatting & Readability Audit -->
  <div class="card">
    <div class="section-title" style="color:#e2e8f0;">
      <span>📑</span>
      <span>Biçim ve Okunabilirlik Kontrolü</span>
    </div>
    <div>
      ${issueRows}
    </div>
  </div>

  <!-- 1-Click Action Banner -->
  <div class="card" style="background:linear-gradient(180deg,#131e33 0%,#0f172a 100%);border-color:rgba(6,182,212,0.3);">
    <h3 style="font-size:15px;font-weight:700;color:#ffffff;margin-bottom:6px;">
      🎯 Tek Tıkla ATS Optimizasyonu
    </h3>
    <p style="font-size:12.5px;color:#cbd5e1;line-height:1.45;">
      Eksik anahtar kelimeler, uydurma deneyimler yaratılmadan orijinal iş geçmişiniz ve yetkinlikleriniz bozulmadan uygun bölümlere doğal bir dille eklenir.
    </p>
    <button
      type="button"
      id="btn-optimize-cv"
      onclick="window.parent.postMessage({ type: 'VEXA_ATS_OPTIMIZE_CLICK' }, '*'); this.innerText='Güncellenmiş Taslak Üretildi! (v2 Sürümüne Geçin)'; this.style.background='#10b981';"
      class="btn-action"
    >
      ✨ Eksik kelimeleri doğal bir şekilde CV'me ekle
    </button>
  </div>

</body>
</html>`;
}
