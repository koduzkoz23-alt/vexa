import { useState, useRef, type ChangeEvent } from 'react';
import {
  FileCheck2,
  FileText,
  Sparkles,
  Upload,
  X,
  Check,
  AlertCircle,
  Briefcase,
  Layers,
} from 'lucide-react';
import {
  generateAtsReport,
  generateAtsReportHtml,
  type AtsAnalysisResult,
} from '../lib/atsAnalyzer.ts';
import type { ArtifactDoc } from '../lib/artifactHelpers.ts';

interface AtsAnalysisModalProps {
  isOpen: boolean;
  conversationId: string;
  onClose: () => void;
  onCompleteAnalysis: (artifact: ArtifactDoc, result: AtsAnalysisResult) => void;
}

const SAMPLE_CV_TEXT = `# Berk Kartal
E-posta: berk.kartal@example.com | Tel: +90 555 123 4567 | Konum: İstanbul, TR
GitHub: github.com/berkkartal | LinkedIn: linkedin.com/in/berkkartal

## Profesyonel Özet
5+ yıldır modern web ve bulut teknolojileri üzerine çalışan, kullanıcı deneyimini ve sistem performansını ön planda tutan yazılım mühendisi. Büyük ölçekli kurumsal paneller ve API servisleri geliştirme konusunda deneyimli.

## İş Deneyimi
### Kıdemli Yazılım Geliştirici | Nova Yazılım A.Ş. (2022 - Günümüz)
- React ve TypeScript mimarisi ile modern tek sayfa uygulamalar (SPA) geliştirildi.
- Node.js ve Express tabanlı REST API mikroservisleri tasarlandı ve devreye alındı.
- PostgreSQL veri modelleri ve performans optimizasyonu sağlandı.

### Full-Stack Geliştirici | Alpha Bilişim (2019 - 2022)
- JavaScript, HTML5 ve CSS3 standartlarıyla responsive arayüzler kodlandı.
- MySQL veritabanı sorguları ve veri yedekleme otomasyonları oluşturuldu.
- Git ve Jira ile Agile/Scrum sprint süreçleri yönetildi.

## Eğitim
- Bilgisayar Mühendisliği Lisans | İstanbul Teknik Üniversitesi (2015 - 2019)

## Beceriler
- Diller: TypeScript, JavaScript, SQL, HTML5, CSS3
- Kütüphaneler: React, Redux, Tailwind CSS, Express
- Veritabanı: PostgreSQL, MySQL
- Araçlar: Git, Jira, Linux
`;

const SAMPLE_JOB_POSTINGS = [
  {
    title: 'Senior Full-Stack Engineer (React & Cloud)',
    text: `Pozisyon: Senior Full-Stack Engineer
Aranan Nitelikler:
- En az 4 yıl React, TypeScript ve Node.js tecrübesi.
- Docker ve Kubernetes konteyner teknolojileri ile çalışma deneyimi.
- CI/CD süreçleri (GitHub Actions) ve AWS (Amazon Web Services) bulut altyapısı bilgisi.
- PostgreSQL, Redis ve GraphQL API mimarilerine hakimiyet.
- Unit testing (Jest, Playwright) ve Clean Architecture prensiplerine uygun kod yazma.
- Güçlü analitik düşünme, problem çözme ve takım çalışması becerisi.`,
  },
  {
    title: 'Frontend Developer (Next.js & Tailwind)',
    text: `Frontend Developer
Gereksinimler:
- Modern React, Next.js ve TypeScript ile üretim deneyimi.
- Tailwind CSS, responsive tasarım ve UI/UX standartlarına tam uyum.
- REST API ve WebSockets entegrasyonu.
- Cypress / Jest ile uçtan uca test yazımı.
- Git versiyon kontrolü ve Figma tasarımlarını koda dökme yeteneği.`,
  },
  {
    title: 'FiveM / Lua & Backend Developer',
    text: `FiveM Script & Backend Developer
Gereksinimler:
- FiveM sunucu altyapısı, Lua, QBCore ve ESX script geliştirme tecrübesi.
- MySQL ve SQLite veritabanı optimizasyonu.
- Node.js ve WebSockets ile NUI arayüz entegrasyonları.
- Sunucu güvenliği ve performans optimizasyonu.`,
  },
];

export function AtsAnalysisModal({
  isOpen,
  conversationId,
  onClose,
  onCompleteAnalysis,
}: AtsAnalysisModalProps) {
  const [cvText, setCvText] = useState(SAMPLE_CV_TEXT);
  const [jobText, setJobText] = useState(SAMPLE_JOB_POSTINGS[0].text);
  const [cvFileName, setCvFileName] = useState<string | null>('ornek-cv.md');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvFileName(file.name);
    setErrorMsg(null);

    try {
      if (file.name.endsWith('.pdf')) {
        // Simple plain text reading from PDF stream or notice
        const text = await file.text();
        // Extract readable ASCII/UTF strings from PDF if available
        const clean = text.replace(/[^a-zA-Z0-9üğışöçİĞÜŞÖÇ\s.,;:()/@#\-+]/g, ' ').replace(/\s+/g, ' ');
        if (clean.length > 80) {
          setCvText(clean);
        } else {
          setCvText(`${file.name} yüklendi.\n(PDF içeriği okunabilir metin olarak aşağıda düzenlenebilir):\n\n${SAMPLE_CV_TEXT}`);
        }
      } else {
        const text = await file.text();
        setCvText(text);
      }
    } catch {
      setErrorMsg('Dosya okunurken bir sorun oluştu. Lütfen CV metnini yapıştırarak deneyin.');
    }
  };

  const handleRunAnalysis = () => {
    if (!cvText.trim()) {
      setErrorMsg('Lütfen CV metninizi girin veya bir dosya yükleyin.');
      return;
    }
    if (!jobText.trim()) {
      setErrorMsg('Lütfen başvurulacak iş ilanı metnini girin.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);

    window.setTimeout(() => {
      const result = generateAtsReport(cvText, jobText);
      const reportHtml = generateAtsReportHtml(result);

      const now = Date.now();
      const v1Id = `v-${now}-1`;
      const v2Id = `v-${now}-2`;

      const artifact: ArtifactDoc = {
        id: `art-ats-${now}`,
        conversationId,
        title: `ATS CV Raporu (%${result.matchScore} Uyum)`,
        type: 'html',
        language: 'html',
        versions: [
          {
            id: v1Id,
            versionNumber: 1,
            content: reportHtml,
            summary: `ATS Uyum Raporu (%${result.matchScore})`,
            createdAt: now,
          },
          {
            id: v2Id,
            versionNumber: 2,
            content: result.optimizedCvText,
            summary: 'Eksik Anahtar Kelimeler Eklenmiş ATS Uyumlu CV',
            createdAt: now + 10,
          },
        ],
        activeVersionId: v1Id,
        createdAt: now,
        updatedAt: now,
      };

      setIsAnalyzing(false);
      onCompleteAnalysis(artifact, result);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-4 animate-fadeIn">
      <div className="relative flex w-full max-w-4xl max-h-[92vh] flex-col rounded-3xl border border-cyan-500/30 bg-[#0d131f] shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-gradient-to-r from-cyan-950/30 to-blue-950/20">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-inner">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>ATS CV Analizi</span>
                <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[11px] font-semibold text-cyan-300 border border-cyan-500/40">
                  Skorlama & Eksik Bulma
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                CV'nizi iş ilanıyla karşılaştırın, eksik anahtar kelimeleri bulun ve tek tıkla ATS uyumlu hale getirin.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="rounded-xl p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column: CV Input */}
            <div className="space-y-3 flex flex-col">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-cyan-400" />
                  <span>1. Özgeçmiş / CV (PDF veya Metin)</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCvText(SAMPLE_CV_TEXT);
                    setCvFileName('ornek-cv.md');
                  }}
                  className="text-[11.5px] font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Örnek CV Doldur
                </button>
              </div>

              {/* Upload Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border border-dashed border-cyan-500/35 bg-cyan-950/15 p-4 text-center hover:border-cyan-400 hover:bg-cyan-950/25 transition-all"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload className="mx-auto h-6 w-6 text-cyan-400 mb-1.5" />
                <span className="block text-xs font-semibold text-zinc-200">
                  {cvFileName ? `Yüklendi: ${cvFileName}` : 'PDF veya metin dosyası seçin / buraya sürükleyin'}
                </span>
                <span className="block text-[11px] text-zinc-400 mt-0.5">
                  .pdf, .txt veya .md desteklenir
                </span>
              </div>

              {/* CV Preview Textarea */}
              <div className="flex-1 flex flex-col">
                <span className="text-[11.5px] text-zinc-400 mb-1">CV Metni Önizleme & Düzenleme:</span>
                <textarea
                  value={cvText}
                  onChange={(e) => setCvText(e.target.value)}
                  placeholder="CV metninizi buraya yapıştırabilirsiniz..."
                  className="w-full flex-1 min-h-[220px] rounded-2xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-cyan-500/50 focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* Right Column: Job Posting Input */}
            <div className="space-y-3 flex flex-col">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-cyan-400" />
                  <span>2. Başvurulacak İş İlanı Metni</span>
                </label>
              </div>

              {/* Preset Job Selector */}
              <div>
                <span className="text-[11px] text-zinc-400 block mb-1.5">Hızlı Şablon İlanlar:</span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_JOB_POSTINGS.map((sample) => (
                    <button
                      key={sample.title}
                      type="button"
                      onClick={() => setJobText(sample.text)}
                      className={`rounded-xl px-2.5 py-1 text-[11px] font-medium border transition-colors ${
                        jobText === sample.text
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {sample.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Job Posting Textarea */}
              <div className="flex-1 flex flex-col">
                <span className="text-[11.5px] text-zinc-400 mb-1">İlan Metni / Aranan Nitelikler:</span>
                <textarea
                  value={jobText}
                  onChange={(e) => setJobText(e.target.value)}
                  placeholder="Hedef iş ilanının aranan nitelikler ve sorumluluklar kısmını buraya yapıştırın..."
                  className="w-full flex-1 min-h-[265px] rounded-2xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-cyan-500/50 focus:outline-none resize-none"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 bg-[#0a0f18]">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <span>Rapor, sağdaki canlı <strong>Artifacts Panelinde</strong> açılacaktır.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10 transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-600/30 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 transition-all"
            >
              {isAnalyzing ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Karşılaştırılıyor & Skorlanıyor...</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="h-4 w-4" />
                  <span>Analizi Başlat (ATS Skorunu Hesapla)</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
