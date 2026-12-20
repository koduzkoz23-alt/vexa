export type LegalDeadlineRuleId =
  | 'hmk-istinaf'
  | 'hmk-temyiz'
  | 'hmk-cevap'
  | 'iik-itiraz'
  | 'iik-kambiyo'
  | 'iik-sikayet'
  | 'iyuk-dava'
  | 'iyuk-istinaf'
  | 'cmk-itiraz'
  | 'is-ise-iade-dava';

export interface LegalDeadlineRule {
  id: LegalDeadlineRuleId;
  label: string;
  statute: string;
  amount: number;
  unit: 'days' | 'weeks' | 'months';
  subjectToAdliTatil: boolean;
  note: string;
}

export const LEGAL_DEADLINE_RULES: LegalDeadlineRule[] = [
  {
    id: 'hmk-istinaf',
    label: 'Hukuk Mahkemesi İstinaf Başvurusu',
    statute: 'HMK m. 345',
    amount: 2,
    unit: 'weeks',
    subjectToAdliTatil: true,
    note: 'Tebliğden itibaren 2 hafta. Basit yargılamaya tabi iş ve icra istisna halleri hariç adli tatile rastlarsa uzar.',
  },
  {
    id: 'hmk-temyiz',
    label: 'Hukuk Mahkemesi Temyiz Başvurusu',
    statute: 'HMK m. 361',
    amount: 2,
    unit: 'weeks',
    subjectToAdliTatil: true,
    note: 'BAM kararının tebliğinden itibaren 2 hafta.',
  },
  {
    id: 'hmk-cevap',
    label: 'Dava Dilekçesine Cevap Süresi',
    statute: 'HMK m. 127 / m. 317',
    amount: 2,
    unit: 'weeks',
    subjectToAdliTatil: true,
    note: 'Dava dilekçesinin tebliğinden itibaren 2 hafta (gerektiğinde ek süre talep edilebilir).',
  },
  {
    id: 'iik-itiraz',
    label: 'İlamsız İcra Ödeme Emrine İtiraz',
    statute: 'İİK m. 62',
    amount: 7,
    unit: 'days',
    subjectToAdliTatil: false,
    note: 'Ödeme emrinin tebliğinden itibaren 7 gün. İcra işlemleri adli tatilde durmaz.',
  },
  {
    id: 'iik-kambiyo',
    label: 'Kambiyo Takibinde İtiraz / Şikayet',
    statute: 'İİK m. 168 / 170',
    amount: 5,
    unit: 'days',
    subjectToAdliTatil: false,
    note: 'Kambiyo ödeme emrinin tebliğinden itibaren 5 gün (icra mahkemesine başvuru).',
  },
  {
    id: 'iik-sikayet',
    label: 'İcra Memuru İşlemine Şikayet',
    statute: 'İİK m. 16',
    amount: 7,
    unit: 'days',
    subjectToAdliTatil: false,
    note: 'İşlemin öğrenilmesinden itibaren 7 gün (hakkın yerine getirilmemesi hariç).',
  },
  {
    id: 'iyuk-dava',
    label: 'İdari Yargı Genel Dava Açma Süresi',
    statute: 'İYUK m. 7',
    amount: 60,
    unit: 'days',
    subjectToAdliTatil: true,
    note: 'İdari işlemin tebliğinden itibaren 60 gün (vergi mahkemelerinde 30 gün).',
  },
  {
    id: 'iyuk-istinaf',
    label: 'İdari Yargı İstinaf / Temyiz',
    statute: 'İYUK m. 45 / 46',
    amount: 30,
    unit: 'days',
    subjectToAdliTatil: true,
    note: 'Kararın tebliğinden itibaren 30 gün (ivedi yargılama usulleri hariç).',
  },
  {
    id: 'cmk-itiraz',
    label: 'Ceza Muhakemesi İtiraz / İstinaf / Temyiz',
    statute: 'CMK m. 268 / 273 / 291 (7499 SK)',
    amount: 2,
    unit: 'weeks',
    subjectToAdliTatil: true,
    note: '1 Haziran 2024 sonrası yürürlüğe giren yeknesak 2 haftalık kanun yolu süresi.',
  },
  {
    id: 'is-ise-iade-dava',
    label: 'İşe İade Arabuluculuk Son Tutanağı Sonrası Dava',
    statute: '4857 SK m. 20',
    amount: 2,
    unit: 'weeks',
    subjectToAdliTatil: false,
    note: 'Anlaşmama son tutanağının düzenlendiği tarihten itibaren 2 hafta (iş mahkemesi basit yargılama).',
  },
];

const FIXED_TR_HOLIDAYS_MM_DD = new Set([
  '01-01', // Yılbaşı
  '04-23', // Ulusal Egemenlik ve Çocuk Bayramı
  '05-01', // Emek ve Dayanışma Günü
  '05-19', // Atatürk'ü Anma, Gençlik ve Spor Bayramı
  '07-15', // Demokrasi ve Millî Birlik Günü
  '08-30', // Zafer Bayramı
  '10-29', // Cumhuriyet Bayramı
]);

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDateLocal(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function formatTurkishDate(d: Date): string {
  return d.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  });
}

function isWeekendOrFixedHoliday(d: Date): boolean {
  const day = d.getDay();
  if (day === 0 || day === 6) return true;
  const key = `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  return FIXED_TR_HOLIDAYS_MM_DD.has(key);
}

function isDuringAdliTatil(d: Date): boolean {
  const month = d.getMonth() + 1;
  const day = d.getDate();
  if (month === 7 && day >= 20) return true;
  if (month === 8) return true;
  return false;
}

export interface DeadlineCalculationResult {
  rule: LegalDeadlineRule;
  serviceDateIso: string;
  rawExpiryDateIso: string;
  finalExpiryDateIso: string;
  finalExpiryFormatted: string;
  extendedByAdliTatil: boolean;
  extendedByHolidayOrWeekend: boolean;
  remainingDaysFromToday: number;
}

export function calculateLegalDeadline(
  serviceDateIso: string,
  ruleId: LegalDeadlineRuleId
): DeadlineCalculationResult | null {
  const rule = LEGAL_DEADLINE_RULES.find((r) => r.id === ruleId);
  if (!rule) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(serviceDateIso.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const start = new Date(year, month, day, 12, 0, 0);
  if (Number.isNaN(start.getTime())) return null;

  const rawExpiry = new Date(start.getTime());
  if (rule.unit === 'days') {
    rawExpiry.setDate(rawExpiry.getDate() + rule.amount);
  } else if (rule.unit === 'weeks') {
    rawExpiry.setDate(rawExpiry.getDate() + rule.amount * 7);
  } else {
    const targetMonth = rawExpiry.getMonth() + rule.amount;
    rawExpiry.setMonth(targetMonth);
    if (rawExpiry.getDate() !== day) {
      rawExpiry.setDate(0);
    }
  }

  const finalExpiry = new Date(rawExpiry.getTime());
  let extendedByAdliTatil = false;
  if (rule.subjectToAdliTatil && isDuringAdliTatil(finalExpiry)) {
    // HMK m. 104: Adli tatile rastlayan süreler 31 Ağustos bitiminden itibaren 7 gün uzar (7 Eylül)
    finalExpiry.setMonth(8, 7); // September 7
    extendedByAdliTatil = true;
  }

  let extendedByHolidayOrWeekend = false;
  while (isWeekendOrFixedHoliday(finalExpiry)) {
    finalExpiry.setDate(finalExpiry.getDate() + 1);
    extendedByHolidayOrWeekend = true;
  }

  const now = new Date();
  const todayNoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const diffMs = finalExpiry.getTime() - todayNoon.getTime();
  const remainingDaysFromToday = Math.round(diffMs / (1000 * 60 * 60 * 24));

  return {
    rule,
    serviceDateIso,
    rawExpiryDateIso: formatIsoDateLocal(rawExpiry),
    finalExpiryDateIso: formatIsoDateLocal(finalExpiry),
    finalExpiryFormatted: formatTurkishDate(finalExpiry),
    extendedByAdliTatil,
    extendedByHolidayOrWeekend,
    remainingDaysFromToday,
  };
}

export interface LitigationCostResult {
  claimAmountTry: number;
  nispiKararIlamHarci: number;
  pesinHarcCeyrek: number;
  kalanKararHarci: number;
  tahminiVekaletUcreti: number;
  basvurmaHarciTahmini: number;
}

export function calculateLitigationCosts(
  claimAmountTry: number,
  courtKind: 'asliye-hukuk' | 'sulh-hukuk' | 'ticaret' | 'is'
): LitigationCostResult {
  const safeAmount = Math.max(0, Number.isFinite(claimAmountTry) ? claimAmountTry : 0);
  // Binde 68,31 nispi karar ve ilam harcı
  const nispiKararIlamHarci = Math.round(safeAmount * 0.06831 * 100) / 100;
  const pesinHarcCeyrek = Math.round((nispiKararIlamHarci / 4) * 100) / 100;
  const kalanKararHarci = Math.round((nispiKararIlamHarci - pesinHarcCeyrek) * 100) / 100;

  // Basamaklı AAÜT Kademe Simülasyonu (3. Kısım nispi tarife basamakları)
  const brackets: Array<{ limit: number; rate: number }> = [
    { limit: 400_000, rate: 0.16 },
    { limit: 400_000, rate: 0.15 },
    { limit: 800_000, rate: 0.14 },
    { limit: 1_200_000, rate: 0.11 },
    { limit: 1_600_000, rate: 0.08 },
    { limit: 2_000_000, rate: 0.05 },
    { limit: 2_400_000, rate: 0.03 },
    { limit: 2_800_000, rate: 0.02 },
    { limit: Number.POSITIVE_INFINITY, rate: 0.01 },
  ];

  let remaining = safeAmount;
  let fee = 0;
  for (const b of brackets) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, b.limit);
    fee += chunk * b.rate;
    remaining -= chunk;
  }

  const maktuFloor =
    courtKind === 'sulh-hukuk'
      ? 18_000
      : courtKind === 'ticaret'
        ? 30_000
        : 30_000;
  const tahminiVekaletUcreti =
    safeAmount === 0 ? maktuFloor : Math.min(safeAmount, Math.max(maktuFloor, Math.round(fee)));

  const basvurmaHarciTahmini = courtKind === 'sulh-hukuk' ? 280 : 615;

  return {
    claimAmountTry: safeAmount,
    nispiKararIlamHarci,
    pesinHarcCeyrek,
    kalanKararHarci,
    tahminiVekaletUcreti,
    basvurmaHarciTahmini,
  };
}

export interface ProlexCaseFile {
  id: string;
  title: string;
  esasNo: string;
  mahkeme: string;
  alan: 'Hukuk' | 'Ceza' | 'İcra' | 'İdare' | 'İş';
  muvekkil: string;
  karsiTaraf: string;
  durum: 'Aktif' | 'Duruşma Yaklaşıyor' | 'İstinaf / Temyiz' | 'Kapandı';
  sonTarih?: string;
  notlar: string;
  updatedAt: number;
}

const PROLEX_CASES_STORAGE_KEY = 'vexa_prolex_cases_v1';

export function loadProlexCases(): ProlexCaseFile[] {
  try {
    const raw = localStorage.getItem(PROLEX_CASES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ProlexCaseFile[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProlexCases(cases: ProlexCaseFile[]): void {
  try {
    localStorage.setItem(PROLEX_CASES_STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // Ignore quota errors
  }
}

export const PROLEX_SAMPLE_CASES: ProlexCaseFile[] = [
  {
    id: 'case-sample-kira',
    title: 'İki Haklı İhtar Nedeniyle Tahliye Davası',
    esasNo: '2026/142 E.',
    mahkeme: 'İstanbul 4. Sulh Hukuk Mahkemesi',
    alan: 'Hukuk',
    muvekkil: 'Ahmet Yılmaz',
    karsiTaraf: 'Kuzey Lojistik A.Ş.',
    durum: 'Duruşma Yaklaşıyor',
    sonTarih: formatIsoDateLocal(new Date(Date.now() + 9 * 86400_000)),
    notlar: 'TBK m. 352/2 dayanaklı kira dönemi sonu 1 aylık hak düşürücü süre içinde açıldı.',
    updatedAt: Date.now() - 86400_000,
  },
  {
    id: 'case-sample-is',
    title: 'İşe İade ve Boşta Geçen Süre Alacağı',
    esasNo: '2026/88 E.',
    mahkeme: 'Ankara 12. İş Mahkemesi',
    alan: 'İş',
    muvekkil: 'Selin Demir',
    karsiTaraf: 'Marmara Teknoloji Ltd. Şti.',
    durum: 'Aktif',
    sonTarih: formatIsoDateLocal(new Date(Date.now() + 21 * 86400_000)),
    notlar: 'Arabuluculuk son tutanağı dosyada. Tanık listesi ve SGK hizmet dökümü sunuldu.',
    updatedAt: Date.now() - 172800_000,
  },
];

export const LEGAL_RESEARCH_PRESETS: Array<{
  title: string;
  area: string;
  query: string;
}> = [
  {
    title: 'İki Haklı İhtar Tahliye Şartları',
    area: 'TBK m. 352/2',
    query:
      'Kiracım aynı kira yılı içinde iki ayın kirasını geç ödedi, ikisi için de noterden yazılı ihtar gönderdim. Tahliye davası açma şartları, 1 aylık hak düşürücü süre ve görevli mahkeme nedir?',
  },
  {
    title: 'Haksız Fesih Kıdem & İhbar Tazminatı',
    area: '4857 SK · Arabuluculuk',
    query:
      'Belirsiz süreli iş sözleşmesi işveren tarafından geçerli neden gösterilmeden feshedildi. İşe iade mi yoksa kıdem-ihbar davası mı daha avantajlıdır? Zorunlu arabuluculuk süresi ve zamanaşımı nedir?',
  },
  {
    title: 'İcra Takibine İtirazın İptali & İnkâr Tazminatı',
    area: 'İİK m. 67',
    query:
      'Faturaya dayalı ilamsız icra takibine borçlu süresinde itiraz etti. İtirazın iptali davasında %20 icra inkâr tazminatı şartları, arabuluculuk zorunluluğu (ticari uyuşmazlık) ve ispat yükü nasıldır?',
  },
  {
    title: 'KVKK Aydınlatma ve Açık Rıza İhlali',
    area: '6698 SK',
    query:
      'Çalışanların biyometrik verilerinin açık rıza alınmadan işlenmesi durumunda KVKK Kurul kararları ışığında idari yaptırım riskleri ve hukuki sorumluluk nedir?',
  },
];

export const PETITION_TEMPLATES: Array<{
  id: string;
  label: string;
  courtHeader: string;
  subject: string;
  instructions: string;
}> = [
  {
    id: 'tahliye',
    label: 'İki Haklı İhtar Tahliye Dilekçesi',
    courtHeader: 'NÖBETÇİ SULH HUKUK MAHKEMESİ SAYIN HAKİMLİĞİNE',
    subject: 'Kiralananın iki haklı ihtar nedeniyle tahliyesi talebidir (TBK m. 352/2).',
    instructions:
      'TBK m. 352/2 ve HMK m. 4/1-a uyarınca kira dönemi içinde iki ayrı ay kirasının süresinde ödenmemesi üzerine çekilen haklı ihtarlara dayalı tahliye davası dilekçesi hazırla.',
  },
  {
    id: 'itirazin-iptali',
    label: 'İtirazın İptali Dava Dilekçesi',
    courtHeader: 'NÖBETÇİ ASLİYE TİCARET MAHKEMESİ SAYIN HAKİMLİĞİNE',
    subject: 'İtirazın iptali, takibin devamı ve %20 icra inkâr tazminatı talebidir (İİK m. 67).',
    instructions:
      'TTK m. 5/A uyarınca zorunlu ticari arabuluculuk sürecinin anlaşamama ile sonuçlandığını belirterek İİK m. 67 kapsamında itirazın iptali ve %20 icra inkâr tazminatı talep eden dava dilekçesi hazırla.',
  },
  {
    id: 'cevap',
    label: 'Hukuk Mahkemesi Cevap Dilekçesi',
    courtHeader: 'ASLİYE HUKUK MAHKEMESİ SAYIN HAKİMLİĞİNE',
    subject: 'Dava dilekçesine karşı cevaplarımızın ve ilk itirazlarımızın sunulmasıdır.',
    instructions:
      'HMK m. 127 kapsamında süresinde sunulan, usulden ilk itirazları (yetki/görev/arabuluculuk dava şartı) ve esastan inkâr/savunma gerekçelerini içeren profesyonel cevap dilekçesi taslağı hazırla.',
  },
  {
    id: 'ihtarname',
    label: 'Noter İhtarnamesi Taslağı',
    courtHeader: 'İHTARNAME',
    subject: 'Sözleşmeye aykırılığın giderilmesi ve temerrüt ihtarıdır.',
    instructions:
      'Keşideci ve muhatap alanları açıkça belirtilmiş, TBK m. 117 temerrüt şartlarını sağlayan, kesin süre ve hukuki sonuç uyarısı içeren resmi noter ihtarnamesi taslağı hazırla.',
  },
];

export function buildLegalResearchPrompt(userQuestion: string): string {
  return [
    'Sen Türk Hukuku alanında uzmanlaşmış kıdemli bir hukuk araştırma asistanısın (Prolex Hukuk Modülü).',
    'Kullanıcının sorusunu Türk mevzuatı (TBK, HMK, TMK, TCK, CMK, İİK, İYUK, TTK, 4857 SK, 6698 SK vb.) ve güncel Yargıtay / Danıştay içtihat eğilimleri çerçevesinde analiz et.',
    'KESİN KURALLAR:',
    '- Yalnızca emin olduğun kanun maddelerini ve açık hukuki ilkeleri belirt; uydurma Esas/Karar numarası üretme. Güncel karar numarasını doğrulayamadığın yerde açıkça "[Emsal karar künyesi UYAP/Kazancı üzerinden doğrulanmalıdır]" notu düş.',
    '- Yanıtını şu profesyonel başlıklarla yapılandır:',
    '  1. **Hukuki Sorunun Ayrıştırılması** (uyuşmazlık türü, görevli/yetkili mahkeme, dava şartı arabuluculuk durumu)',
    '  2. **Dayanak Mevzuat Maddeleri** (madde numaralarıyla açık gerekçe)',
    '  3. **Yargıtay / Danıştay İçtihat Yönü** (yerleşik içtihat ilkeleri)',
    '  4. **Usul ve Hak Düşürücü Süre / Zamanaşımı Uyarıları**',
    '  5. **Uygulama Stratejisi ve Delil Listesi**',
    '',
    `HUKUKİ SORU / OLAY:\n${userQuestion.trim()}`,
  ].join('\n');
}

export function buildPetitionDraftPrompt(params: {
  courtHeader: string;
  subject: string;
  partiesNote: string;
  factsAndRequests: string;
}): string {
  return [
    'Türk Hukuku usulüne ve UYAP/mahkeme dilekçe standartlarına uygun, eksiksiz ve resmi dilde bir hukuk metni (dilekçe veya ihtarname) taslağı oluştur.',
    'Metni doğrudan kullanılabilecek tam dilekçe biçiminde yaz; gereksiz sohbet giriş cümlesi ekleme.',
    'Bölümler: Mahkeme/Başlık, DAVACI/DAVALI (veya KEŞİDECİ/MUHATAP), KONU, AÇIKLAMALAR (maddeler halinde kronolojik), HUKUKİ NEDENLER, HUKUKİ DELİLLER, SONUÇ VE İSTEM, Tarih ve İmza bloğu.',
    `Eksik kişisel bilgileri [TARAF BİLGİSİ / TC / ADRES] şeklinde yer tutucu olarak bırak.`,
    '',
    `Başlık: ${params.courtHeader}`,
    `Konu: ${params.subject}`,
    params.partiesNote.trim() ? `Taraf Bilgileri: ${params.partiesNote.trim()}` : '',
    `Olay Özeti ve Talepler:\n${params.factsAndRequests.trim()}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildContractReviewPrompt(
  mode: 'risk-audit' | 'compare',
  primaryText: string,
  secondaryText?: string
): string {
  if (mode === 'compare') {
    return [
      'Aşağıdaki iki hukuki metni / sözleşme sürümünü Türk Borçlar Kanunu ve ticari uygulama açısından madde madde kıyasla.',
      'Başlıklar: 1. Kritik Değişiklikler ve Risk Farkları, 2. Eksilen veya Zayıflayan Güvenceler, 3. Taraflar Lehine/Aleyhine Etki Özeti, 4. Önerilen Revizyonlar.',
      '',
      `METİN 1 (Önceki / Taslak):\n${primaryText.slice(0, 14000)}`,
      '',
      `METİN 2 (Yeni / Karşı Taraf Revizesi):\n${(secondaryText || '').slice(0, 14000)}`,
    ].join('\n');
  }

  return [
    'Aşağıdaki sözleşmeyi veya hukuki belgeyi Türk Hukuku (TBK, TTK, 4857 SK, 6698 KVKK, HMK yetki/tahkim şartları) açısından incele.',
    'Başlıklar: 1. Yüksek Riskli ve Aleyhe Maddeler, 2. Cezai Şart / Sorumluluk Sınırı / Fesih Dengesi, 3. Eksik Koruyucu Hükümler, 4. Somut Revizyon Metni Önerileri.',
    '',
    `İNCELENECEK BELGE:\n${primaryText.slice(0, 22000)}`,
  ].join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildWordDocBlob(title: string, bodyText: string): Blob {
  const paragraphs = bodyText
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return '<p>&nbsp;</p>';
      if (
        trimmed === trimmed.toUpperCase() &&
        trimmed.length < 95 &&
        (trimmed.includes('MAHKEME') || trimmed.includes('İHTARNAME') || trimmed.includes('BAŞKANLIĞI'))
      ) {
        return `<p style="text-align:center;font-weight:bold;margin-bottom:14pt;">${escapeHtml(trimmed)}</p>`;
      }
      return `<p style="text-align:justify;line-height:1.45;margin:0 0 8pt 0;">${escapeHtml(line)}</p>`;
    })
    .join('\n');

  const html = `\uFEFF<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="tr">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(title)}</title>
<style>
@page { size: A4; margin: 2.5cm; }
body { font-family: "Times New Roman", serif; font-size: 12pt; color: #000000; }
</style>
</head>
<body>
${paragraphs}
</body>
</html>`;

  return new Blob([html], { type: 'application/msword;charset=utf-8' });
}

export function buildUyapUdfXmlBlob(bodyText: string): Blob {
  const lines = bodyText.split(/\r?\n/);
  let offset = 0;
  const contentParts: string[] = [];
  const paragraphNodes: string[] = [];

  for (const rawLine of lines) {
    const lineText = `${rawLine}\n`;
    const len = lineText.length;
    contentParts.push(lineText);
    paragraphNodes.push(
      `<paragraph Alignment="3" LeftIndent="0.0" RightIndent="0.0"><content startOffset="${offset}" length="${len}" /></paragraph>`
    );
    offset += len;
  }

  const fullCdata = contentParts.join('').replace(/\]\]>/g, ']]]]><![CDATA[>');
  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<template format_id="1.8">
<content><![CDATA[${fullCdata}]]></content>
<properties><pageFormat mediaSizeName="1" leftMargin="70.86614" rightMargin="70.86614" topMargin="70.86614" bottomMargin="70.86614" paperOrientation="1" headerFOffset="20.0" footerFOffset="20.0" /></properties>
<elements resolver="hvl-default">
${paragraphNodes.join('\n')}
</elements>
<styles><style name="default" description="Geçerli" family="Times New Roman" size="12" /></styles>
</template>`;

  return new Blob([xml], { type: 'application/xml;charset=utf-8' });
}

export function downloadBlobFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
