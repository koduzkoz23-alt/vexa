import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Usb,
  X,
} from 'lucide-react';
import {
  YUBIKEY_PARTNER_BUNDLES,
  generateYubiKeyOrderRef,
  loadYubiKeyOrders,
  saveYubiKeyOrder,
  type YubiKeyPartnerBundle,
  type YubiKeyPartnerOrder,
} from '../lib/securitySettings.ts';
import { BrandEmblem } from './Sidebar.tsx';

function formatTry(amount: number): string {
  try {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₺${amount}`;
  }
}

function formatOrderDateTr(ms: number): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 16);
  }
}

export function YubicoPartnerEmblem({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dims = size === 'sm' ? 'h-8 w-8' : 'h-11 w-11';
  const iconDims = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';
  return (
    <div
      aria-hidden="true"
      className={`flex ${dims} items-center justify-center rounded-full bg-[#88B02B] shadow-lg`}
    >
      <svg viewBox="0 0 24 24" className={`${iconDims} text-white`} fill="none">
        <path
          d="M7.5 6.5L12 13.2L16.5 6.5M12 13.2V18.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function YubiKeyPartnerStoreModal({
  userEmail,
  onClose,
  onOpenPasskeySetup,
}: {
  userEmail: string;
  onClose: () => void;
  onOpenPasskeySetup?: () => void;
}) {
  const [selectedId, setSelectedId] =
    useState<YubiKeyPartnerBundle['id']>('vexa-dual-pack');
  const [quantity, setQuantity] = useState(1);
  const [recipientName, setRecipientName] = useState('');
  const [email, setEmail] = useState(userEmail || '');
  const [phone, setPhone] = useState('+90 ');
  const [city, setCity] = useState('İstanbul');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [orders, setOrders] = useState<YubiKeyPartnerOrder[]>(() =>
    loadYubiKeyOrders()
  );
  const [latestOrder, setLatestOrder] = useState<YubiKeyPartnerOrder | null>(
    null
  );
  const [copiedRef, setCopiedRef] = useState(false);

  const selectedBundle =
    YUBIKEY_PARTNER_BUNDLES.find((b) => b.id === selectedId) ??
    YUBIKEY_PARTNER_BUNDLES[0];
  const totalTry = selectedBundle.partnerPriceTry * quantity;
  const totalSavings =
    (selectedBundle.regularPriceTry - selectedBundle.partnerPriceTry) * quantity;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = recipientName.trim();
    const cleanedEmail = email.trim();
    const cleanedPhone = phone.replace(/\s+/g, ' ').trim();
    const cleanedCity = city.trim();
    const cleanedAddress = address.trim();

    if (cleanedName.length < 3) {
      setFormError('Lütfen teslim alacak kişinin ad ve soyadını girin.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setFormError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (cleanedPhone.replace(/\D/g, '').length < 10) {
      setFormError('Lütfen geçerli bir iletişim telefonu girin.');
      return;
    }
    if (cleanedCity.length < 2 || cleanedAddress.length < 8) {
      setFormError('Lütfen şehir ve teslimat adresi bilgilerini eksiksiz doldurun.');
      return;
    }

    setFormError(null);
    const created: YubiKeyPartnerOrder = {
      orderRef: generateYubiKeyOrderRef(),
      bundleId: selectedBundle.id,
      bundleName: selectedBundle.name,
      quantity,
      totalTry,
      recipientName: cleanedName,
      email: cleanedEmail,
      phone: cleanedPhone,
      city: cleanedCity,
      address: cleanedAddress,
      createdAt: Date.now(),
      status: 'Talep Oluşturuldu',
    };
    const nextOrders = saveYubiKeyOrder(created);
    setOrders(nextOrders);
    setLatestOrder(created);
  };

  const handleCopyRef = (orderRef: string) => {
    try {
      navigator.clipboard?.writeText(orderRef).catch(() => {});
    } catch {
      // Clipboard unavailable in restricted contexts
    }
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="yubikey-partner-store-title"
      onClick={onClose}
      className="fixed inset-0 z-[165] flex items-center justify-center bg-black/80 backdrop-blur-[3px] p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full flex-col overflow-hidden bg-[#111216] text-zinc-100 shadow-2xl sm:h-[90vh] sm:max-h-[820px] sm:max-w-[980px] sm:rounded-2xl sm:border sm:border-white/[0.12]"
      >
        {/* Top Partner Store Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#16171D] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center -space-x-1.5 shrink-0">
              <YubicoPartnerEmblem size="sm" />
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#121216] shadow">
                <BrandEmblem sizeClass="h-4 w-4" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-semibold tracking-tight text-white">
                  Yubico × Vexa
                </span>
                <span className="rounded bg-[#88B02B]/20 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#A8D145]">
                  TR İş Ortaklığı
                </span>
              </div>
              <p className="truncate text-[11.5px] text-zinc-400">
                Resmi FIDO2 Donanım Güvenlik Anahtarı Seçimi ve Sipariş Talebi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://www.yubico.com/tr/store/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.09] transition-colors"
            >
              <span>Yubico TR Mağazası</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="İş ortaklığı mağazasını kapat"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Scrollable Store Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            {/* Left Column: Bundle Catalog & Specs */}
            <div className="space-y-6 lg:col-span-7">
              <div>
                <h1
                  id="yubikey-partner-store-title"
                  className="text-[22px] font-semibold tracking-tight text-white"
                >
                  Vexa Hesabın İçin YubiKey Seç
                </h1>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-300">
                  Parola ve SMS tabanlı saldırılara karşı hesabını donanım
                  düzeyinde kilitle. Özel iş ortaklığı paketi, hem masaüstü hem
                  mobil cihazlar için iki ayrı FIDO2/WebAuthn anahtarı içerir.
                </p>
              </div>

              {/* Bundle Selector Cards */}
              <div
                role="radiogroup"
                aria-label="YubiKey iş ortaklığı paketleri"
                className="space-y-3"
              >
                {YUBIKEY_PARTNER_BUNDLES.map((bundle) => {
                  const isSelected = bundle.id === selectedBundle.id;
                  return (
                    <button
                      key={bundle.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setSelectedId(bundle.id);
                        setLatestOrder(null);
                      }}
                      className={`w-full rounded-xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-[#88B02B] bg-[#88B02B]/[0.08] shadow-[0_0_0_1px_rgba(136,176,43,0.4)]'
                          : 'border-white/[0.1] bg-[#16171D] hover:border-white/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14.5px] font-semibold text-white">
                              {bundle.name}
                            </span>
                            {bundle.badge && (
                              <span className="rounded bg-[#88B02B] px-2 py-0.5 text-[10.5px] font-semibold text-black">
                                {bundle.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[12px] text-zinc-400">
                            {bundle.subtitle}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-[16px] font-bold text-white">
                            {formatTry(bundle.partnerPriceTry)}
                          </div>
                          <div className="flex items-center justify-end gap-1.5 text-[11.5px]">
                            <span className="text-zinc-500 line-through">
                              {formatTry(bundle.regularPriceTry)}
                            </span>
                            <span className="font-medium text-[#A8D145]">
                              -%{bundle.discountPercent}
                            </span>
                          </div>
                        </div>
                      </div>

                      <ul className="mt-3 space-y-1.5 border-t border-white/[0.07] pt-3">
                        {bundle.includes.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-[12px] text-zinc-300"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A8D145]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                        <span>Protokol: {bundle.protocols}</span>
                        {bundle.passkeyOnlyProfile && (
                          <span className="text-sky-300">
                            Sertleştirilmiş Geçiş Anahtarı Profili
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Technical Notice + Architecture Pillars */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-[#16171D] p-3.5">
                  <Usb
                    className="h-4 w-4 text-[#A8D145]"
                    aria-hidden="true"
                  />
                  <div className="mt-2 text-[12.5px] font-medium text-white">
                    USB-C Nano + NFC
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-400">
                    Biri bilgisayarında sabit, diğeri telefon ve yedek erişim
                    için yanında.
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#16171D] p-3.5">
                  <ShieldCheck
                    className="h-4 w-4 text-sky-400"
                    aria-hidden="true"
                  />
                  <div className="mt-2 text-[12.5px] font-medium text-white">
                    Kimlik Avı Koruması
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-400">
                    Alan adı doğrulamalı kriptografik imza ile sahte giriş
                    sayfalarını engeller.
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#16171D] p-3.5">
                  <Smartphone
                    className="h-4 w-4 text-zinc-200"
                    aria-hidden="true"
                  />
                  <div className="mt-2 text-[12.5px] font-medium text-white">
                    Gelişmiş Güvenlik Uyumlu
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-400">
                    İkili paket, Gelişmiş Hesap Güvenliği için gereken iki
                    anahtar şartını tek seferde sağlar.
                  </p>
                </div>
              </div>

              {selectedBundle.id === 'vexa-dual-pack' && (
                <div className="rounded-xl border border-sky-500/20 bg-sky-500/[0.06] px-4 py-3 text-[12px] leading-relaxed text-zinc-300">
                  <strong className="font-semibold text-white">
                    Özel Güvenlik Notu:
                  </strong>{' '}
                  Vexa × YubiKey 2&apos;li Güvenlik Paketi anahtarları,
                  maksimum koruma amacıyla yalnızca FIDO2/WebAuthn geçiş
                  anahtarı oturumları için yapılandırılmıştır; eski OTP ve OATH
                  kod modülleri kapalıdır.
                </div>
              )}
            </div>

            {/* Right Column: Order Request Form or Confirmation */}
            <div className="space-y-4 lg:col-span-5">
              {latestOrder ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-[#151A17] p-5">
                  <div className="flex items-center gap-2.5 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span className="text-[14px] font-semibold">
                      İş Ortaklığı Sipariş Talebi Alındı
                    </span>
                  </div>

                  <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-300">
                    Talebin <strong>{latestOrder.email}</strong> adresi için
                    kaydedildi. Türkiye yetkili dağıtım partneri üzerinden
                    doğrulama ve ödeme bağlantısı e-postana iletilecektir.
                  </p>

                  <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#101214] p-3.5 space-y-2 text-[12px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400">Referans Kodu</span>
                      <div className="flex items-center gap-1.5">
                        <code className="font-mono font-semibold text-white">
                          {latestOrder.orderRef}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyRef(latestOrder.orderRef)}
                          aria-label="Sipariş referans kodunu kopyala"
                          className="rounded p-1 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                        >
                          {copiedRef ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400">Paket</span>
                      <span className="text-right font-medium text-zinc-100">
                        {latestOrder.quantity}× {latestOrder.bundleName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400">Toplam Tutar</span>
                      <span className="font-semibold text-[#A8D145]">
                        {formatTry(latestOrder.totalTry)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400">Teslimat</span>
                      <span className="text-zinc-200">{latestOrder.city}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    {onOpenPasskeySetup && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenPasskeySetup();
                        }}
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                      >
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        <span>Anahtar eline ulaştıysa şimdi tanımla</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setLatestOrder(null)}
                      className="h-9 w-full rounded-xl border border-white/[0.12] text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors"
                    >
                      Yeni paket seç veya düzenle
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleOrderSubmit}
                  className="rounded-2xl border border-white/[0.1] bg-[#16171D] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <div>
                      <h2 className="text-[14.5px] font-semibold text-white">
                        Sipariş Özeti &amp; Teslimat
                      </h2>
                      <p className="text-[11.5px] text-zinc-400">
                        Yubico × Vexa iş ortaklığı indirimi uygulandı
                      </p>
                    </div>
                    <PackageCheck
                      className="h-5 w-5 text-[#A8D145]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="rounded-xl border border-white/[0.08] bg-[#101115] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="font-medium text-white truncate">
                        {selectedBundle.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <label
                          htmlFor="yubikey-qty"
                          className="text-[11.5px] text-zinc-400"
                        >
                          Adet:
                        </label>
                        <select
                          id="yubikey-qty"
                          value={quantity}
                          onChange={(e) => setQuantity(Number(e.target.value))}
                          className="h-7 rounded-md border border-white/[0.14] bg-[#1A1B22] px-2 text-[12px] text-white focus:border-[#88B02B] focus:outline-none"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[12px] text-zinc-400">
                      <span>İş Ortaklığı Kazancı</span>
                      <span className="text-[#A8D145]">
                        -{formatTry(totalSavings)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/[0.07] pt-2 text-[14px] font-semibold text-white">
                      <span>Tahmini Toplam (KDV Dahil)</span>
                      <span>{formatTry(totalTry)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="yk-name"
                        className="block text-[11.5px] font-medium text-zinc-300"
                      >
                        Ad Soyad
                      </label>
                      <input
                        id="yk-name"
                        type="text"
                        required
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="Örn. Ahmet Yılmaz"
                        className="mt-1 h-9 w-full rounded-lg border border-white/[0.12] bg-[#101115] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#88B02B] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="yk-email"
                          className="block text-[11.5px] font-medium text-zinc-300"
                        >
                          Hesap E-postası
                        </label>
                        <input
                          id="yk-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="ornek@vexa.ai"
                          className="mt-1 h-9 w-full rounded-lg border border-white/[0.12] bg-[#101115] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#88B02B] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="yk-phone"
                          className="block text-[11.5px] font-medium text-zinc-300"
                        >
                          Telefon
                        </label>
                        <input
                          id="yk-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+90 5XX XXX XX XX"
                          className="mt-1 h-9 w-full rounded-lg border border-white/[0.12] bg-[#101115] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#88B02B] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="yk-city"
                          className="block text-[11.5px] font-medium text-zinc-300"
                        >
                          Şehir
                        </label>
                        <input
                          id="yk-city"
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="mt-1 h-9 w-full rounded-lg border border-white/[0.12] bg-[#101115] px-3 text-[12.5px] text-white focus:border-[#88B02B] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="yk-address"
                          className="block text-[11.5px] font-medium text-zinc-300"
                        >
                          Teslimat Adresi
                        </label>
                        <input
                          id="yk-address"
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Mahalle, cadde, bina ve daire no"
                          className="mt-1 h-9 w-full rounded-lg border border-white/[0.12] bg-[#101115] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#88B02B] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="h-10 w-full rounded-xl bg-[#88B02B] px-4 text-[13px] font-semibold text-black hover:bg-[#99C236] transition-colors"
                  >
                    İş Ortaklığı Sipariş Talebi Oluştur
                  </button>

                  <p className="text-[11px] leading-relaxed text-zinc-400">
                    Devam ettiğinde yalnızca sipariş doğrulama amacıyla e-posta
                    adresin yetkili Yubico Türkiye dağıtım kanalıyla
                    eşleştirilir.
                  </p>
                </form>
              )}

              {/* Past Partner Orders */}
              {orders.length > 0 && (
                <div className="rounded-xl border border-white/[0.08] bg-[#16171D] p-4">
                  <div className="text-[12px] font-semibold text-zinc-200">
                    Son YubiKey Sipariş Taleplerin ({orders.length})
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {orders.slice(0, 3).map((ord) => (
                      <div
                        key={ord.orderRef}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#101115] px-3 py-2 text-[11.5px]"
                      >
                        <div className="min-w-0">
                          <div className="font-mono font-medium text-white">
                            {ord.orderRef}
                          </div>
                          <div className="truncate text-zinc-400">
                            {ord.quantity}× {ord.bundleName} ·{' '}
                            {formatOrderDateTr(ord.createdAt)}
                          </div>
                        </div>
                        <span className="shrink-0 rounded bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-medium text-emerald-300">
                          {ord.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
