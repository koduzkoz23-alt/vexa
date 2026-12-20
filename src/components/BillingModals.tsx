import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Download,
  FileText,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BILLING_COUNTRIES,
  buildInvoiceDocumentText,
  detectCardBrand,
  formatCardNumberInput,
  formatExpiryInput,
  validateCardForm,
  type BillingProfile,
  type BillingTransaction,
  type PaymentBrand,
  type ValidatedCardResult,
} from '../lib/billingSettings.ts';
import { BrandEmblem } from './Sidebar.tsx';

function triggerDocumentDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CardBrandBadgeGroup({ activeBrand }: { activeBrand: PaymentBrand }) {
  const isSpecific =
    activeBrand === 'visa' ||
    activeBrand === 'mastercard' ||
    activeBrand === 'discover' ||
    activeBrand === 'amex';

  const pillOpacity = (target: PaymentBrand) =>
    !isSpecific || activeBrand === target ? 'opacity-100' : 'opacity-30';

  return (
    <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
      {/* Mastercard */}
      <span
        className={`inline-flex h-[18px] w-[26px] items-center justify-center rounded-[3px] bg-zinc-900 border border-white/10 transition-opacity ${pillOpacity('mastercard')}`}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#EB001B] -mr-1" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#F79E1B]/90" />
      </span>
      {/* Visa */}
      <span
        className={`inline-flex h-[18px] w-[28px] items-center justify-center rounded-[3px] bg-[#1A1F71] text-[8px] font-extrabold italic tracking-tight text-white transition-opacity ${pillOpacity('visa')}`}
      >
        VISA
      </span>
      {/* Discover */}
      <span
        className={`inline-flex h-[18px] w-[30px] items-center justify-center rounded-[3px] bg-white text-[6px] font-bold tracking-tight text-zinc-900 border border-zinc-200 transition-opacity ${pillOpacity('discover')}`}
      >
        DISC<span className="text-orange-500">●</span>
      </span>
      {/* Amex */}
      <span
        className={`inline-flex h-[18px] w-[26px] items-center justify-center rounded-[3px] bg-[#016FD0] text-[6.5px] font-extrabold tracking-tight text-white transition-opacity ${pillOpacity('amex')}`}
      >
        AMEX
      </span>
    </div>
  );
}

interface InvoiceReceiptModalProps {
  transaction: BillingTransaction;
  profile: BillingProfile;
  onClose: () => void;
}

export function InvoiceReceiptModal({
  transaction,
  profile,
  onClose,
}: InvoiceReceiptModalProps) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const isPaid = transaction.status === 'paid';
  const statusHeading = isPaid ? 'Fatura ödendi' : 'Fatura geçersiz';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-receipt-title"
      className="fixed inset-0 z-[130] overflow-y-auto bg-black/92 backdrop-blur-sm p-4 sm:p-6 flex flex-col items-center"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Fatura penceresini kapat"
        className="fixed right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-200 hover:bg-white/20 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div
        className="my-auto w-full max-w-[430px] flex flex-col items-center"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Brand Mark */}
        <div className="mb-5 flex items-center gap-2.5 self-start sm:self-center">
          <BrandEmblem sizeClass="h-6 w-6 text-white" />
          <span className="text-[15px] font-semibold tracking-tight text-white">
            Vexa
          </span>
        </div>

        {/* White Receipt Card */}
        <div className="w-full rounded-2xl bg-white p-6 sm:p-7 text-zinc-900 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 text-zinc-400">
              <FileText className="h-6 w-6" aria-hidden="true" />
              <span
                className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white ${
                  isPaid ? 'bg-emerald-600 text-white' : 'bg-zinc-600 text-white'
                }`}
              >
                <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
              </span>
            </div>

            <p
              id="invoice-receipt-title"
              className="mt-4 text-[13px] font-medium text-zinc-500"
            >
              {statusHeading}
            </p>

            <p className="mt-1 text-[32px] font-bold tracking-tight text-zinc-950 tabular-nums">
              {transaction.amountLabel}
            </p>

            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              aria-expanded={showDetails}
              className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-zinc-600 hover:text-zinc-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded"
            >
              <span>Fatura ayrıntılarını görüntüle</span>
              <ChevronRight
                className={`h-3.5 w-3.5 transition-transform ${showDetails ? 'rotate-90' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {showDetails && (
            <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-[12.5px] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Abonelik planı</span>
                <span className="font-medium text-zinc-900">{transaction.planTitle}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Hizmet dönemi</span>
                <span className="font-medium text-zinc-900 tabular-nums">
                  {transaction.periodLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Ödeme yöntemi</span>
                <span className="font-medium text-zinc-900">{transaction.paymentSummary}</span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200 pt-2">
                <span className="text-zinc-500">Ara toplam</span>
                <span className="font-medium text-zinc-900 tabular-nums">
                  {transaction.subtotalLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Vergi</span>
                <span className="font-medium text-zinc-900 tabular-nums">
                  {transaction.taxLabel}
                </span>
              </div>
              <div className="border-t border-zinc-200 pt-2 text-[11.5px] text-zinc-500">
                <div className="font-medium text-zinc-700">{profile.name}</div>
                <div>{profile.email}</div>
                <div>
                  {profile.addressLine}, {profile.cityPostal}, {profile.country}
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-2.5 border-t border-zinc-100 pt-4 text-[13px]">
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-500">Fatura numarası</span>
              <span className="font-medium text-zinc-800 tabular-nums">
                {transaction.invoiceNumber}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-500">Ödeme tarihi</span>
              <span className="font-medium text-zinc-800 tabular-nums">
                {transaction.longDateLabel}
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                triggerDocumentDownload(
                  `vexa-fatura-${transaction.invoiceNumber}.txt`,
                  buildInvoiceDocumentText(transaction, profile, 'invoice')
                )
              }
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 text-[13px] font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Faturayı indir</span>
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDocumentDownload(
                  `vexa-makbuz-${transaction.invoiceNumber}.txt`,
                  buildInvoiceDocumentText(transaction, profile, 'receipt')
                )
              }
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 text-[13px] font-semibold text-white hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Makbuzu indir</span>
            </button>
          </div>
        </div>

        {/* Clean Vexa Footer */}
        <div className="mt-6 text-center text-[11.5px] text-zinc-400 space-y-1.5">
          <p className="font-medium text-zinc-300">Vexa Ödeme Altyapısı</p>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="hover:text-white transition-colors"
            >
              Koşullar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="hover:text-white transition-colors"
            >
              Gizlilik
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AddPaymentMethodModalProps {
  defaultName: string;
  defaultCountry: string;
  onAddCard: (result: ValidatedCardResult) => void;
  onAddExpressWallet: (wallet: 'apple_pay' | 'google_pay') => void;
  onClose: () => void;
}

export function AddPaymentMethodModal({
  defaultName,
  defaultCountry,
  onAddCard,
  onAddExpressWallet,
  onClose,
}: AddPaymentMethodModalProps) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkEmail, setLinkEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [fullName, setFullName] = useState(defaultName);
  const [country, setCountry] = useState(
    BILLING_COUNTRIES.includes(defaultCountry) ? defaultCountry : 'Türkiye'
  );
  const [address, setAddress] = useState('');
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const countryWrapperRef = useRef<HTMLDivElement | null>(null);
  const selectedCountryOptionRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.stopImmediatePropagation();
        if (countryDropdownOpen) {
          setCountryDropdownOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [countryDropdownOpen, onClose]);

  useEffect(() => {
    if (!countryDropdownOpen) return;
    selectedCountryOptionRef.current?.scrollIntoView({ block: 'center' });

    const handlePointerDown = (event: PointerEvent) => {
      if (
        countryWrapperRef.current &&
        !countryWrapperRef.current.contains(event.target as Node)
      ) {
        setCountryDropdownOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [countryDropdownOpen]);

  const detected = detectCardBrand(cardNumber);
  const addressPlaceholder = country === 'Türkiye' ? 'Adres' : 'Adres satırı 1';
  const isFormReady =
    cardNumber.replace(/\D/g, '').length >= 15 &&
    expiry.replace(/\D/g, '').length === 4 &&
    cvc.replace(/\D/g, '').length >= 3 &&
    fullName.trim().length > 0 &&
    address.trim().length > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateCardForm({
      cardNumber,
      expiry,
      cvc,
      fullName,
      country,
      address,
      linkEmail: linkOpen ? linkEmail : undefined,
    });
    if (!validation.ok) {
      setErrorMessage(validation.error);
      return;
    }
    setErrorMessage(null);
    onAddCard(validation);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-payment-method-title"
      className="fixed inset-0 z-[130] overflow-y-auto bg-black/80 backdrop-blur-sm p-4 flex flex-col items-center"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-[436px] rounded-2xl border border-white/12 bg-[#212124] p-6 text-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <h2 id="add-payment-method-title" className="text-[17px] font-semibold text-white">
            Ödeme yöntemi ekle
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 text-[12px] leading-relaxed text-zinc-400">
          Devam ederek Vexa&apos;in bu ödeme yöntemini kaydetmesine ve gelecekteki
          ödemeler için kullanmasına izin verirsiniz.
        </p>

        {/* Express Wallet Buttons */}
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={() => onAddExpressWallet('apple_pay')}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-white text-[14px] font-semibold text-black hover:bg-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
            </svg>
            <span>Pay</span>
          </button>

          <button
            type="button"
            onClick={() => onAddExpressWallet('google_pay')}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-white text-[14px] font-medium text-zinc-800 hover:bg-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Pay</span>
          </button>
        </div>

        {/* Divider */}
        <div className="my-4 flex items-center gap-3 text-[11.5px] text-zinc-400">
          <span className="h-px flex-1 bg-white/10" />
          <span>veya</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        {/* Link Quick Checkout Toggle */}
        <div className="mb-3">
          {!linkOpen ? (
            <button
              type="button"
              onClick={() => setLinkOpen(true)}
              className="inline-flex items-center gap-2 text-[12.5px] font-medium text-zinc-200 hover:text-white transition-colors"
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-emerald-500/20 text-emerald-400">
                <Lock className="h-3 w-3" aria-hidden="true" />
              </span>
              <span>Link ile güvenli, hızlı ödeme</span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            </button>
          ) : (
            <div className="rounded-xl border border-white/12 bg-[#1A1A1D] p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-emerald-500/20 text-emerald-400">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="text-[12.5px] font-semibold text-white">
                    Link ile güvenli, hızlı ödeme
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLinkOpen(false)}
                  aria-label="Link bölümünü kapat"
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-400">
                Kayıtlı bilgileriniz ile güvenli şekilde ödeme yapın veya bir dahaki sefere daha
                hızlı ödeme yapmak için bir Link hesabı oluşturun.
              </p>
              <label className="mt-3 block rounded-xl border border-white/25 bg-[#212124] px-3 py-2 focus-within:border-white">
                <span className="block text-[10.5px] text-zinc-400">E-posta</span>
                <input
                  type="email"
                  value={linkEmail}
                  onChange={(event) => setLinkEmail(event.target.value)}
                  placeholder="siz@ornek.com"
                  className="mt-0.5 w-full bg-transparent text-[13px] text-white placeholder:text-zinc-500 focus:outline-none"
                />
              </label>
              <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-zinc-400">
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-zinc-700 text-[9px] text-white">
                  ›
                </span>
                <span>link</span>
              </div>
            </div>
          )}
        </div>

        {/* Card & Billing Address Form */}
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {/* Card Number */}
          <div className="rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70 transition-colors">
            <label htmlFor="billing-card-number" className="block text-[10.5px] text-zinc-400">
              Kart numarası
            </label>
            <div className="mt-0.5 flex items-center justify-between gap-2">
              <input
                id="billing-card-number"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={cardNumber}
                onChange={(event) => {
                  setCardNumber(formatCardNumberInput(event.target.value));
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="1234 1234 1234 1234"
                className="w-full min-w-0 bg-transparent text-[13.5px] text-white placeholder:text-zinc-500 focus:outline-none tabular-nums"
              />
              <CardBrandBadgeGroup activeBrand={detected.brand} />
            </div>
          </div>

          {/* Expiry + CVC */}
          <div className="grid grid-cols-2 gap-2.5">
            <label className="rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70 transition-colors">
              <span className="block text-[10.5px] text-zinc-400">Son Kullanma Tarihi</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={expiry}
                onChange={(event) => {
                  setExpiry(formatExpiryInput(event.target.value));
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="AA / YY"
                className="mt-0.5 w-full bg-transparent text-[13.5px] text-white placeholder:text-zinc-500 focus:outline-none tabular-nums"
              />
            </label>

            <label className="rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70 transition-colors">
              <span className="block text-[10.5px] text-zinc-400">Güvenlik kodu</span>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  value={cvc}
                  onChange={(event) => {
                    setCvc(event.target.value.replace(/\D/g, '').slice(0, 4));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="CVC"
                  className="w-full min-w-0 bg-transparent text-[13.5px] text-white placeholder:text-zinc-500 focus:outline-none tabular-nums"
                />
                <CreditCard className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
              </div>
            </label>
          </div>

          {/* Billing Address Group */}
          <div className="pt-1 space-y-2.5">
            <h3 className="text-[12.5px] font-semibold text-zinc-200">Fatura adresi</h3>

            <label className="block rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70 transition-colors">
              <span className="block text-[10.5px] text-zinc-400">Ad ve soyadı</span>
              <input
                type="text"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Ad ve soyadı"
                className="mt-0.5 w-full bg-transparent text-[13.5px] text-white placeholder:text-zinc-500 focus:outline-none"
              />
            </label>

            {/* Country / Region Combobox */}
            <div ref={countryWrapperRef} className="relative">
              {countryDropdownOpen && (
                <div
                  role="listbox"
                  aria-label="Ülke veya bölge listesi"
                  className="absolute bottom-full left-0 right-0 z-30 mb-1.5 max-h-60 overflow-y-auto rounded-xl border border-white/15 bg-[#2A2A2E] py-1 shadow-2xl"
                >
                  {BILLING_COUNTRIES.map((countryName) => {
                    const isSelected = countryName === country;
                    return (
                      <button
                        key={countryName}
                        ref={isSelected ? selectedCountryOptionRef : undefined}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setCountry(countryName);
                          setCountryDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-3.5 py-1.5 text-left text-[13px] transition-colors ${
                          isSelected
                            ? 'bg-sky-400 font-medium text-zinc-950'
                            : 'text-zinc-200 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span>{countryName}</span>
                        {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={countryDropdownOpen}
                onClick={() => setCountryDropdownOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  countryDropdownOpen
                    ? 'border-white/70 bg-[#1C1C1F]'
                    : 'border-white/15 bg-[#1C1C1F] hover:border-white/30'
                }`}
              >
                <div>
                  <span className="block text-[10.5px] text-zinc-400">Ülke veya bölge</span>
                  <span className="mt-0.5 block text-[13.5px] font-medium text-white">
                    {country}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-zinc-400 transition-transform ${
                    countryDropdownOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <label className="block rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70 transition-colors">
              <span className="block text-[10.5px] text-zinc-400">{addressPlaceholder}</span>
              <input
                type="text"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder={addressPlaceholder}
                className="mt-0.5 w-full bg-transparent text-[13.5px] text-white placeholder:text-zinc-500 focus:outline-none"
              />
            </label>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className={`mt-2 flex h-10 w-full items-center justify-center rounded-full text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isFormReady
                ? 'bg-white text-black hover:bg-zinc-200'
                : 'bg-white/25 text-zinc-300 hover:bg-white/35'
            }`}
          >
            Devam
          </button>
        </form>
      </div>
    </div>
  );
}

interface EditBillingProfileModalProps {
  profile: BillingProfile;
  onSave: (next: BillingProfile) => void;
  onClose: () => void;
}

export function EditBillingProfileModal({
  profile,
  onSave,
  onClose,
}: EditBillingProfileModalProps) {
  const [email, setEmail] = useState(profile.email);
  const [name, setName] = useState(profile.name);
  const [addressLine, setAddressLine] = useState(profile.addressLine);
  const [cityPostal, setCityPostal] = useState(profile.cityPostal);
  const [country, setCountry] = useState(profile.country);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Lütfen geçerli bir faturalama e-posta adresi girin.');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Lütfen fatura sahibi adını girin.');
      return;
    }
    if (!addressLine.trim()) {
      setErrorMessage('Lütfen fatura adresini girin.');
      return;
    }
    onSave({
      email: trimmedEmail,
      name: name.trim(),
      addressLine: addressLine.trim(),
      cityPostal: cityPostal.trim(),
      country,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-billing-profile-title"
      className="fixed inset-0 z-[130] overflow-y-auto bg-black/80 backdrop-blur-sm p-4 flex flex-col items-center"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-[440px] rounded-2xl border border-white/12 bg-[#212124] p-6 text-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="edit-billing-profile-title" className="text-[17px] font-semibold text-white">
            Fatura bilgilerini düzenle
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
          <label className="block rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70">
            <span className="block text-[10.5px] text-zinc-400">Faturalama e-postası</span>
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="mt-0.5 w-full bg-transparent text-[13.5px] text-white focus:outline-none"
            />
          </label>

          <label className="block rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70">
            <span className="block text-[10.5px] text-zinc-400">Ad</span>
            <input
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="mt-0.5 w-full bg-transparent text-[13.5px] text-white focus:outline-none"
            />
          </label>

          <label className="block rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70">
            <span className="block text-[10.5px] text-zinc-400">Adres satırı</span>
            <input
              type="text"
              value={addressLine}
              onChange={(event) => {
                setAddressLine(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="mt-0.5 w-full bg-transparent text-[13.5px] text-white focus:outline-none"
            />
          </label>

          <label className="block rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70">
            <span className="block text-[10.5px] text-zinc-400">İlçe, şehir ve posta kodu</span>
            <input
              type="text"
              value={cityPostal}
              onChange={(event) => setCityPostal(event.target.value)}
              className="mt-0.5 w-full bg-transparent text-[13.5px] text-white focus:outline-none"
            />
          </label>

          <label className="block rounded-xl border border-white/15 bg-[#1C1C1F] px-3.5 py-2.5 focus-within:border-white/70">
            <span className="block text-[10.5px] text-zinc-400">Ülke veya bölge</span>
            <select
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className="mt-0.5 w-full bg-[#1C1C1F] text-[13.5px] text-white focus:outline-none"
            >
              {BILLING_COUNTRIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-5 flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-full border border-white/15 bg-transparent px-4 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="h-9 rounded-full bg-white px-5 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
            >
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
