import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDownCircle,
  Check,
  ChevronRight,
  Copy,
  Edit3,
  Globe,
  Menu,
  MoreHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import desktopBgImg from '../assets/images/download_desktop_bg_1797694844122.jpg';
import mobileBgImg from '../assets/images/download_mobile_bg_1797694843889.jpg';
import petPhotoImg from '../assets/images/download_mobile_pet_photo_1797694845421.jpg';
import petArtImg from '../assets/images/download_mobile_pet_art_1797694843910.jpg';
import {
  APP_DOWNLOAD_GUIDES,
  type AppDownloadGuide,
  type HelpResourceTopicId,
} from '../lib/helpMenuCatalog.ts';
import type { SettingsSectionId } from '../lib/settingsCatalog.ts';
import { BrandEmblem } from './Sidebar.tsx';
import type { BeforeInstallPromptEvent } from './HelpResourceModal.tsx';

interface DownloadAppsViewProps {
  currentOrigin: string;
  installPromptEvent?: BeforeInstallPromptEvent | null;
  onConsumeInstallPrompt?: () => void;
  onNavigateHelpTopic: (topic: HelpResourceTopicId) => void;
  onOpenSettingsSection: (section: SettingsSectionId) => void;
  onClose: () => void;
}

type GuideFocus = 'desktop' | 'ios' | 'android';

function detectDesktopLabel(): string {
  if (typeof navigator === 'undefined') return 'Windows için İndir';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('mac')) return 'macOS için İndir';
  if (ua.includes('linux') && !ua.includes('android')) return 'Linux için İndir';
  return 'Windows için İndir';
}

function AppleMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function AndroidMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.6 9.48l1.84-3.18a.63.63 0 0 0-1.09-.63l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67a.63.63 0 0 0-1.09.63L6.4 9.48A10.81 10.81 0 0 0 1 18h22a10.81 10.81 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
    </svg>
  );
}

export function DownloadAppsView({
  currentOrigin,
  installPromptEvent = null,
  onConsumeInstallPrompt,
  onNavigateHelpTopic,
  onOpenSettingsSection,
  onClose,
}: DownloadAppsViewProps) {
  const [iosQrUrl, setIosQrUrl] = useState<string | null>(null);
  const [androidQrUrl, setAndroidQrUrl] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [installNotice, setInstallNotice] = useState<string | null>(null);
  const [activeGuide, setActiveGuide] = useState<GuideFocus | null>(null);

  const desktopLabel = useMemo(() => detectDesktopLabel(), []);

  useEffect(() => {
    let cancelled = false;
    const base = currentOrigin.replace(/\/+$/, '');
    const opts = {
      width: 240,
      margin: 1,
      color: { dark: '#000000', light: '#FFFFFF' },
    };

    void Promise.all([
      QRCode.toDataURL(`${base}?ref=ios-app`, opts),
      QRCode.toDataURL(`${base}?ref=android-app`, opts),
    ])
      .then(([iosData, androidData]) => {
        if (!cancelled) {
          setIosQrUrl(iosData);
          setAndroidQrUrl(androidData);
        }
      })
      .catch(() => {
        // Ignore QR generation errors; users still have buttons and link copy
      });

    return () => {
      cancelled = true;
    };
  }, [currentOrigin]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeGuide) {
        e.stopPropagation();
        setActiveGuide(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeGuide]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentOrigin);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDesktopInstall = async () => {
    if (installPromptEvent) {
      try {
        await installPromptEvent.prompt();
        const choice = await installPromptEvent.userChoice;
        onConsumeInstallPrompt?.();
        setInstallNotice(
          choice.outcome === 'accepted'
            ? 'Vexa masaüstü uygulaması kurulumu başlatıldı.'
            : 'Kurulum iptal edildi. İstediğiniz zaman aşağıdaki adımlarla kurabilirsiniz.'
        );
        return;
      } catch {
        // Fallback to manual guide dialog
      }
    }
    setActiveGuide('desktop');
  };

  const selectedGuide: AppDownloadGuide | undefined = useMemo(() => {
    if (!activeGuide) return undefined;
    if (activeGuide === 'ios') {
      return APP_DOWNLOAD_GUIDES.find((g) => g.id === 'ios-safari');
    }
    if (activeGuide === 'android') {
      return APP_DOWNLOAD_GUIDES.find((g) => g.id === 'android-chrome');
    }
    return APP_DOWNLOAD_GUIDES.find((g) => g.id === 'desktop-chrome-edge');
  }, [activeGuide]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Vexa — Uygulamaları indir"
      className="fixed inset-0 z-50 overflow-y-auto bg-black text-zinc-100"
    >
      {/* Top Bar — clean 3-zone contract */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-white/[0.06] bg-black/90 px-5 backdrop-blur-md sm:px-8">
        {/* Zone 1: Single brand lockup */}
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        >
          <BrandEmblem sizeClass="h-6 w-6" />
          <span className="font-display text-[17px] font-semibold tracking-tight">
            Vexa
          </span>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Uygulama indirme bağlantıları"
          className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-400"
        >
          <button
            type="button"
            onClick={() => onNavigateHelpTopic('help-center')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            Hakkında
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('desktop-download')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            Masaüstü
          </button>
          <button
            type="button"
            onClick={() => onNavigateHelpTopic('release-notes')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            Sürüm notları
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('mobile-download')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            Mobil
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('desktop-download')}
            className="whitespace-nowrap shrink-0 text-white"
          >
            İndir
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white px-4 py-1.5 text-[13px] font-semibold text-black whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Vexa’yı dene
        </button>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1040px] px-5 pt-14 pb-24 sm:px-8 lg:pt-20 space-y-24 lg:space-y-32">
        {/* Section 1: Desktop Hero Split */}
        <section
          id="desktop-download"
          className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16"
        >
          {/* Left Visual Card */}
          <div
            className="relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden rounded-[22px] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between"
            style={{
              background:
                'linear-gradient(135deg, #c7d2fe 0%, #ddd6fe 52%, #e0f2fe 100%)',
            }}
          >
            <img
              src={desktopBgImg}
              alt="Vexa masaüstü önizleme arka planı"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />

            {/* Floating Prompt Bubble */}
            <div className="relative z-10 mt-6 rounded-2xl bg-white/95 px-4 py-3.5 text-[12.5px] leading-snug text-zinc-900 shadow-[0_14px_38px_rgba(30,27,75,0.14)] backdrop-blur-sm">
              <span>Notlarıma bak: </span>
              <span className="font-semibold text-blue-600">Takvim</span>
              <span>, </span>
              <span className="font-semibold text-violet-600">Slack</span>
              <span> ve </span>
              <span className="font-semibold text-emerald-600">Drive</span>
              <span> üzerinden haftalık yönetici özeti oluştur</span>
            </div>

            {/* Overlapping Document Preview Sheet */}
            <div className="relative z-10 -mb-8 ml-3 flex overflow-hidden rounded-t-2xl border border-white/70 bg-white/85 shadow-[0_18px_48px_rgba(30,27,75,0.18)] backdrop-blur-md">
              <div className="w-[34%] shrink-0 border-r border-zinc-200/80 bg-white/70 p-3.5 space-y-2.5">
                <div className="text-[10px] font-semibold text-zinc-400">
                  Özet
                </div>
                <div className="h-1.5 w-4/5 rounded-full bg-zinc-200" />
                <div className="h-1.5 w-3/5 rounded-full bg-zinc-200" />
                <div className="mt-3 space-y-2">
                  <div className="h-1.5 w-full rounded-full bg-zinc-200/90" />
                  <div className="h-1.5 w-5/6 rounded-full bg-zinc-200/90" />
                  <div className="h-1.5 w-2/3 rounded-full bg-zinc-200/90" />
                </div>
              </div>
              <div className="flex-1 p-3.5 space-y-2.5">
                <div className="text-[10px] font-semibold text-rose-500">
                  Yönetici Özeti
                </div>
                <div className="h-24 w-full rounded-lg bg-gradient-to-br from-indigo-300 via-sky-200 to-purple-300 p-3 flex items-end">
                  <span className="text-[11px] font-semibold text-indigo-950/80">
                    Q4 Planlama Notları
                  </span>
                </div>
                <div className="text-[13px] font-semibold text-zinc-700 tracking-tight">
                  Yönetici Özeti
                </div>
              </div>
            </div>
          </div>

          {/* Right Copy & Actions */}
          <div className="mx-auto w-full max-w-[440px]">
            <h1 className="font-display text-[40px] sm:text-[52px] font-semibold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
              Masaüstü için Vexa’yı indir
            </h1>
            <p className="mt-5 text-[14.5px] leading-relaxed text-zinc-300">
              Vexa’yı masaüstünüze taşıyın. Vexa size yardımcı olurken belgelerinizden, ekran görüntülerinizden, dosyalarınızdan ve ekranınızda gördüğünüz her şeyden yararlanabilir.
            </p>
            <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-400">
              Tarayıcınızdan tek tıkla bağımsız masaüstü uygulaması olarak yükleyip hızlıca açabilirsiniz.
            </p>

            <div className="mt-7 flex flex-col items-start gap-3.5">
              <button
                type="button"
                onClick={() => void handleDesktopInstall()}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-semibold text-black transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap"
              >
                <ArrowDownCircle className="h-4 w-4" aria-hidden="true" />
                <span>{desktopLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveGuide('desktop')}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-zinc-300 transition-colors hover:text-white"
              >
                <span>Tarayıcı kurulum adımlarını gör</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {installNotice && (
              <p role="status" className="mt-4 text-[13px] text-sky-400">
                {installNotice}
              </p>
            )}
          </div>
        </section>

        {/* Section 2: Mobile Download Split */}
        <section
          id="mobile-download"
          className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16"
        >
          {/* Left Copy & Real QR Codes */}
          <div className="mx-auto w-full max-w-[440px] order-2 lg:order-1">
            <h2 className="font-display text-[38px] sm:text-[50px] font-semibold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
              Mobil cihazlar için Vexa’yı indir
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-zinc-300">
              Nerede olursanız olun, telefonunuzdan yazılı ve sesli sohbetler yapın, ayrıntılı görseller oluşturun ve görevlerinizi Vexa’ya devredin.
            </p>

            {/* Real QR Cards */}
            <div className="mt-8 flex flex-wrap items-start gap-4">
              <div className="flex w-[144px] flex-col items-center gap-3">
                <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-white p-2.5 shadow-lg">
                  {iosQrUrl ? (
                    <img
                      src={iosQrUrl}
                      alt="iOS için Vexa QR kodu"
                      className="h-full w-full rounded-md"
                    />
                  ) : (
                    <Smartphone className="h-10 w-10 text-zinc-400" aria-hidden="true" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGuide('ios')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2 text-[13px] font-semibold text-black transition-colors hover:bg-zinc-200 whitespace-nowrap"
                >
                  <AppleMark className="h-3.5 w-3.5" />
                  <span>iOS</span>
                </button>
              </div>

              <div className="flex w-[144px] flex-col items-center gap-3">
                <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-white p-2.5 shadow-lg">
                  {androidQrUrl ? (
                    <img
                      src={androidQrUrl}
                      alt="Android için Vexa QR kodu"
                      className="h-full w-full rounded-md"
                    />
                  ) : (
                    <Smartphone className="h-10 w-10 text-zinc-400" aria-hidden="true" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGuide('android')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2 text-[13px] font-semibold text-black transition-colors hover:bg-zinc-200 whitespace-nowrap"
                >
                  <AndroidMark className="h-3.5 w-3.5" />
                  <span>Android</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Phone Visual Showcase */}
          <div
            className="relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden rounded-[22px] border border-white/[0.08] px-10 pt-8 sm:px-14 sm:pt-10 flex items-end justify-center order-1 lg:order-2"
            style={{
              background:
                'linear-gradient(180deg, #93c5fd 0%, #dbeafe 55%, #fdba74 100%)',
            }}
          >
            <img
              src={mobileBgImg}
              alt="Vexa mobil arka planı"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />

            {/* Crisp Phone Mockup Frame */}
            <div className="relative z-10 flex h-full w-full max-w-[270px] flex-col overflow-hidden rounded-t-[34px] border-[6px] border-b-0 border-white/85 bg-[#FAF9F7] text-zinc-900 shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
              {/* Status Bar */}
              <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[10px] font-semibold text-zinc-700 tabular-nums">
                <span>11:30</span>
                <div className="h-2 w-12 rounded-full bg-zinc-200/80" />
                <span>5G</span>
              </div>

              {/* Mobile Header */}
              <div className="flex items-center justify-between px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm">
                    <Menu className="h-3.5 w-3.5 text-zinc-700" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-zinc-900 shadow-sm">
                    Vexa
                  </span>
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-white px-2 py-1 shadow-sm">
                  <Edit3 className="h-3 w-3 text-zinc-700" aria-hidden="true" />
                  <MoreHorizontal className="h-3 w-3 text-zinc-700" aria-hidden="true" />
                </div>
              </div>

              {/* Chat Bubbles */}
              <div className="flex-1 space-y-2.5 px-3.5 pt-2 overflow-hidden">
                <div className="flex justify-end">
                  <img
                    src={petPhotoImg}
                    alt="Örnek köpek fotoğrafı"
                    referrerPolicy="no-referrer"
                    className="h-24 w-20 rounded-2xl object-cover shadow-sm"
                  />
                </div>
                <div className="flex justify-end">
                  <div className="rounded-2xl bg-zinc-200/85 px-3 py-1.5 text-[10.5px] font-medium text-zinc-800">
                    Köpeğimi yağlı boya tablosuna çevir
                  </div>
                </div>
                <div className="pt-0.5">
                  <img
                    src={petArtImg}
                    alt="Oluşturulan yağlı boya portre"
                    referrerPolicy="no-referrer"
                    className="h-32 w-full rounded-2xl object-cover shadow-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-white/[0.1] bg-black">
        <div className="mx-auto w-full max-w-[1040px] px-5 py-12 sm:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
            <div className="flex items-start">
              <button
                type="button"
                onClick={onClose}
                aria-label="Vexa ana ekrana dön"
                className="flex items-center gap-2 text-white hover:opacity-85 transition-opacity"
              >
                <BrandEmblem sizeClass="h-7 w-7" />
              </button>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <div className="font-semibold text-zinc-400">Vexa</div>
              <div className="flex flex-col items-start gap-2 text-zinc-200">
                <button
                  type="button"
                  onClick={() => onNavigateHelpTopic('help-center')}
                  className="hover:text-white transition-colors"
                >
                  Yardım merkezi
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHelpTopic('release-notes')}
                  className="hover:text-white transition-colors"
                >
                  Sürüm notları
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHelpTopic('privacy-center')}
                  className="hover:text-white transition-colors"
                >
                  Gizlilik merkezi
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHelpTopic('report-bug')}
                  className="hover:text-white transition-colors"
                >
                  Geri bildirim
                </button>
              </div>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <div className="font-semibold text-zinc-400">
                Şartlar ve Politikalar
              </div>
              <div className="flex flex-col items-start gap-2 text-zinc-200">
                <button
                  type="button"
                  onClick={() => onNavigateHelpTopic('terms')}
                  className="hover:text-white transition-colors"
                >
                  Kullanım Şartları
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHelpTopic('privacy-policy')}
                  className="hover:text-white transition-colors"
                >
                  Gizlilik Politikası
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSettingsSection('data-controls')}
                  className="hover:text-white transition-colors"
                >
                  Veri kontrolleri
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSettingsSection('security-signin')}
                  className="hover:text-white transition-colors"
                >
                  Güvenlik ve giriş
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-[12px] text-zinc-400">
            <div className="flex flex-wrap items-center gap-3">
              <span>Vexa © 2026</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onOpenSettingsSection('data-controls')}
                className="underline underline-offset-2 hover:text-white transition-colors"
              >
                Çerezleri yönet
              </button>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Bağlantı kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Bağlantıyı kopyala</span>
                  </>
                )}
              </button>
              <span className="inline-flex items-center gap-1.5 text-zinc-300">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Türkçe</span>
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Platform Step-by-Step Guide Modal */}
      {selectedGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveGuide(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-2xl border border-white/15 bg-[#121214] p-6 text-zinc-100 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] text-zinc-400">
                  {selectedGuide.browser}
                </p>
                <h3
                  id="install-guide-title"
                  className="mt-0.5 text-[16.5px] font-semibold text-white"
                >
                  {selectedGuide.platform}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Kapat"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed text-zinc-300">
              {selectedGuide.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-[12px] text-zinc-500 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 rounded-xl border border-white/10 bg-black/50 p-3 flex items-center justify-between gap-3">
              <span className="truncate font-mono text-[12px] text-zinc-300">
                {currentOrigin}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-white/10 transition-colors"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kopyala</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
