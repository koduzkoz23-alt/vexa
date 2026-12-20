import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bot,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  CreditCard,
  Database,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Gauge,
  Image as ImageIcon,
  Layers,
  Lock,
  Megaphone,
  MessageCircle,
  Mic,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { PlanTier } from '../types/chat.ts';
import {
  BILLING_COUNTRIES,
  addCardPaymentMethod,
  detectCardBrand,
  formatCardNumberInput,
  formatExpiryInput,
  loadBillingSettings,
  saveBillingSettings,
  type BillingSettingsState,
  type PaymentMethodItem,
} from '../lib/billingSettings.ts';

interface UpgradeModalProps {
  isOpen: boolean;
  activePlan: PlanTier;
  onClose: () => void;
  onSelectPlan: (plan: PlanTier) => void;
}

type PlanCategory = 'personal' | 'business';
type ProCapacity = 100 | 200 | 500;
type BillingCycle = 'yearly' | 'monthly';

const PRO_PRICES: Record<ProCapacity, number> = {
  100: 120,
  200: 200,
  500: 360,
};

export function UpgradeModal({
  isOpen,
  activePlan,
  onClose,
  onSelectPlan,
}: UpgradeModalProps) {
  const [category, setCategory] = useState<PlanCategory>('personal');
  const [showAllPersonal, setShowAllPersonal] = useState(false);
  const [proCapacity, setProCapacity] = useState<ProCapacity>(100);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('yearly');
  const [confirmationText, setConfirmationText] = useState<string | null>(null);
  const [billingState, setBillingState] = useState<BillingSettingsState>(() =>
    loadBillingSettings()
  );
  const [checkoutTab, setCheckoutTab] = useState<'new-card' | 'saved-card'>('new-card');
  const [selectedSavedMethodId, setSelectedSavedMethodId] = useState<string | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState<{
    plan: PlanTier;
    label: string;
    priceNumeric: number;
    priceLabel: string;
    cadenceLabel: string;
  } | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState<{
    planLabel: string;
    invoiceNumber: string;
    paymentSummary: string;
    amountLabel: string;
  } | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [showCvc, setShowCvc] = useState(false);
  const [billingCountry, setBillingCountry] = useState(
    () => loadBillingSettings().profile.country || 'Türkiye'
  );
  const [billingAddress, setBillingAddress] = useState(
    () => loadBillingSettings().profile.addressLine || ''
  );
  const [saveCardMeta, setSaveCardMeta] = useState(true);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const pendingCheckoutRef = useRef(pendingCheckout);
  pendingCheckoutRef.current = pendingCheckout;
  const checkoutSuccessRef = useRef(checkoutSuccess);
  checkoutSuccessRef.current = checkoutSuccess;
  const isProcessingRef = useRef(isProcessingPayment);
  isProcessingRef.current = isProcessingPayment;
  const paymentTimerRef = useRef<number | null>(null);

  const clearCardForm = () => {
    setCardHolder('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvc('');
    setShowCvc(false);
    setCheckoutError(null);
  };

  // Reset modal state only when the modal opens or closes — never when pendingCheckout changes.
  useEffect(() => {
    if (!isOpen) {
      if (paymentTimerRef.current !== null) {
        window.clearTimeout(paymentTimerRef.current);
        paymentTimerRef.current = null;
      }
      return;
    }
    const latestBilling = loadBillingSettings();
    setBillingState(latestBilling);
    setBillingCountry(latestBilling.profile.country || 'Türkiye');
    setBillingAddress(latestBilling.profile.addressLine || '');
    const defaultSaved =
      latestBilling.paymentMethods.find((m) => m.isDefault) ??
      latestBilling.paymentMethods[0] ??
      null;
    setSelectedSavedMethodId(defaultSaved?.id ?? null);
    setConfirmationText(null);
    setPendingCheckout(null);
    setCheckoutSuccess(null);
    setIsProcessingPayment(false);
    clearCardForm();
  }, [isOpen]);

  // Separate Escape handler using refs so opening the checkout dialog stays mounted.
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (isProcessingRef.current) return;
      if (checkoutSuccessRef.current) {
        setCheckoutSuccess(null);
        onClose();
      } else if (pendingCheckoutRef.current) {
        setPendingCheckout(null);
        clearCardForm();
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (paymentTimerRef.current !== null) {
        window.clearTimeout(paymentTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const choosePlan = (plan: PlanTier, label: string) => {
    if (plan === 'free') {
      onSelectPlan(plan);
      setConfirmationText(`${label} planı aktif edildi.`);
      return;
    }
    const priceNumericMap: Record<PlanTier, number> = {
      free: 0,
      go: 6,
      plus: 20,
      pro: PRO_PRICES[proCapacity],
      business: billingCycle === 'yearly' ? 20 : 25,
    };
    const numeric = priceNumericMap[plan];
    const cadenceLabel =
      plan === 'business'
        ? billingCycle === 'yearly'
          ? 'Yıllık faturalandırma (aylık karşılığı)'
          : 'Aylık faturalandırma'
        : 'Aylık abonelik · İstediğin zaman iptal et';

    const latestBilling = loadBillingSettings();
    setBillingState(latestBilling);
    setBillingCountry(latestBilling.profile.country || 'Türkiye');
    setBillingAddress(latestBilling.profile.addressLine || '');
    const defaultSaved =
      latestBilling.paymentMethods.find((m) => m.isDefault) ??
      latestBilling.paymentMethods[0] ??
      null;
    setSelectedSavedMethodId(defaultSaved?.id ?? null);
    setCheckoutTab('new-card');
    setCheckoutSuccess(null);
    clearCardForm();
    setPendingCheckout({
      plan,
      label,
      priceNumeric: numeric,
      priceLabel: `$${numeric} / ay`,
      cadenceLabel,
    });
  };

  const formatTurkishCurrency = (value: number): string =>
    `$${value.toFixed(2).replace('.', ',')}`;

  const finalizeUpgrade = (params: {
    plan: PlanTier;
    planLabel: string;
    priceNumeric: number;
    paymentSummary: string;
    nextBillingState: BillingSettingsState;
  }) => {
    const now = new Date();
    const invoiceNumber = `VX-${now.getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;
    const dateShort = now.toLocaleDateString('tr-TR');
    const dateLong = now.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const periodLabel = `${now.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
    })} – ${nextMonth.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`;
    const amountLabel = formatTurkishCurrency(params.priceNumeric);

    const withInvoice: BillingSettingsState = {
      ...params.nextBillingState,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          invoiceNumber,
          planTitle: `Vexa ${params.planLabel}`,
          dateLabel: dateShort,
          longDateLabel: dateLong,
          status: 'paid' as const,
          amountLabel,
          subtotalLabel: amountLabel,
          taxLabel: '$0,00',
          periodLabel,
          paymentSummary: params.paymentSummary,
        },
        ...params.nextBillingState.transactions,
      ].slice(0, 30),
    };

    saveBillingSettings(withInvoice);
    setBillingState(withInvoice);

    // Raw card number and CVC are cleared from React memory immediately.
    clearCardForm();
    setPendingCheckout(null);
    setIsProcessingPayment(false);
    onSelectPlan(params.plan);
    setConfirmationText(
      `${params.planLabel} planı aktif edildi (${params.paymentSummary}).`
    );
    setCheckoutSuccess({
      planLabel: params.planLabel,
      invoiceNumber,
      paymentSummary: params.paymentSummary,
      amountLabel,
    });
  };

  const handleConfirmTestPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingCheckout || isProcessingPayment) return;

    if (checkoutTab === 'saved-card') {
      const saved: PaymentMethodItem | undefined = billingState.paymentMethods.find(
        (m) => m.id === selectedSavedMethodId
      );
      if (!saved) {
        setCheckoutError('Lütfen kayıtlı bir ödeme yöntemi seçin veya yeni kart girin.');
        return;
      }
      setCheckoutError(null);
      setIsProcessingPayment(true);
      const summary = saved.last4
        ? `${saved.brandLabel} •••• ${saved.last4}`
        : saved.brandLabel;
      const snapshot = pendingCheckout;
      paymentTimerRef.current = window.setTimeout(() => {
        finalizeUpgrade({
          plan: snapshot.plan,
          planLabel: snapshot.label,
          priceNumeric: snapshot.priceNumeric,
          paymentSummary: summary,
          nextBillingState: billingState,
        });
      }, 450);
      return;
    }

    const digitsOnly = cardNumber.replace(/\D/g, '');
    const expiryDigits = cardExpiry.replace(/\D/g, '');
    const month = Number(expiryDigits.slice(0, 2));
    const cvcDigits = cardCvc.replace(/\D/g, '');

    if (cardHolder.trim().length < 2) {
      setCheckoutError('Lütfen kart üzerindeki ad ve soyadı girin.');
      return;
    }
    if (digitsOnly.length < 15 || digitsOnly.length > 16) {
      setCheckoutError('Kart numarası 15 veya 16 haneli olmalıdır.');
      return;
    }
    if (expiryDigits.length !== 4 || !Number.isFinite(month) || month < 1 || month > 12) {
      setCheckoutError('Son kullanma tarihini AA / YY biçiminde girin (ör. 12 / 29).');
      return;
    }
    if (cvcDigits.length < 3 || cvcDigits.length > 4) {
      setCheckoutError('Güvenlik kodu (CVC) 3 veya 4 haneli olmalıdır.');
      return;
    }

    const { brand, brandLabel } = detectCardBrand(digitsOnly);
    const last4 = digitsOnly.slice(-4);
    const expMonth = expiryDigits.slice(0, 2);
    const expYear = expiryDigits.slice(2, 4);
    const paymentSummary = `${brandLabel} •••• ${last4}`;

    // Never persist full card number or CVC — optionally keep only masked metadata.
    let nextState: BillingSettingsState = {
      ...billingState,
      profile: {
        ...billingState.profile,
        name: cardHolder.trim() || billingState.profile.name,
        country: BILLING_COUNTRIES.includes(billingCountry)
          ? billingCountry
          : billingState.profile.country,
        addressLine: billingAddress.trim() || billingState.profile.addressLine,
      },
    };
    if (saveCardMeta) {
      nextState = addCardPaymentMethod(nextState, {
        ok: true,
        brand,
        brandLabel,
        last4,
        expMonth,
        expYear,
      });
    }

    setCheckoutError(null);
    setIsProcessingPayment(true);
    const snapshot = pendingCheckout;
    paymentTimerRef.current = window.setTimeout(() => {
      finalizeUpgrade({
        plan: snapshot.plan,
        planLabel: snapshot.label,
        priceNumeric: snapshot.priceNumeric,
        paymentSummary,
        nextBillingState: nextState,
      });
    }, 550);
  };

  const renderPlanButton = (
    plan: PlanTier,
    label: string,
    variant: 'outline' | 'blue' | 'white'
  ) => {
    const isCurrent = activePlan === plan;
    if (isCurrent) {
      return (
        <button
          type="button"
          disabled
          className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 px-4 text-[13.5px] font-medium text-zinc-400 cursor-default"
        >
          Mevcut planın
        </button>
      );
    }

    if (variant === 'blue') {
      return (
        <button
          type="button"
          onClick={() => choosePlan(plan, label)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0A84FF] py-2.5 px-4 text-[13.5px] font-medium text-white hover:bg-[#2393FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>Şimdi başla</span>
        </button>
      );
    }

    if (variant === 'white') {
      return (
        <button
          type="button"
          onClick={() => choosePlan(plan, label)}
          className="w-full rounded-full bg-white py-2.5 px-4 text-[13.5px] font-medium text-black hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
        >
          Şimdi başla
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => choosePlan(plan, label)}
        className="w-full rounded-full border border-white/15 bg-transparent py-2.5 px-4 text-[13.5px] font-medium text-zinc-100 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
      >
        Bu plana geç
      </button>
    );
  };

  const freeCard = (
    <section
      aria-label="Free planı"
      className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#1D1D20] p-6"
    >
      <div>
        <div className="text-[14px] font-medium text-zinc-200">Free</div>
        <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
          Vexa&apos;i dene
        </h3>
        <p className="mt-1 text-[13px] text-zinc-400">
          Bilimsel yapay zekânın neler yapabileceğini gör.
        </p>

        <div className="mt-5">
          {renderPlanButton('free', 'Free', 'outline')}
        </div>

        <div className="mt-5 flex items-baseline gap-1 font-mono tabular-nums">
          <span className="text-sm text-zinc-400 self-start mt-1">$</span>
          <span className="text-[30px] font-semibold leading-none text-white">0</span>
          <span className="text-[13px] text-zinc-400">/ ay</span>
        </div>

        <ul className="mt-6 space-y-3 text-[13px] text-zinc-300">
          <li className="flex items-start gap-2.5">
            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Gündelik yazılı sohbetlerde sınır yok</span>
          </li>
          <li className="flex items-start gap-2.5">
            <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Görsel analizine standart erişim</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Standart bellek ve arşiv erişimi</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Mic className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Sohbetlerde Türkçe sesli iletişim</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Canlı blog ve sayfa tarama desteği</span>
          </li>
        </ul>
      </div>

      <p className="mt-8 text-[11px] leading-relaxed text-zinc-500">
        Kötüye kullanımı önleyici tedbirlere tabi olmak kaydıyla sınırsız. Canlı site içeriği otomatik senkronize edilir.
      </p>
    </section>
  );

  const goCard = (
    <section
      aria-label="Go planı"
      className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#1D1D20] p-6"
    >
      <div>
        <div className="text-[14px] font-medium text-zinc-200">Go</div>
        <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
          Genişletilmiş erişim
        </h3>
        <p className="mt-1 text-[13px] text-zinc-400">
          Daha fazla kullanım hakkıyla daha çok keşfet.
        </p>

        <div className="mt-5">
          {renderPlanButton('go', 'Go', 'white')}
        </div>

        <div className="mt-5 flex items-baseline gap-1 font-mono tabular-nums">
          <span className="text-sm text-zinc-400 self-start mt-1">$</span>
          <span className="text-[30px] font-semibold leading-none text-white">6</span>
          <span className="text-[13px] text-zinc-400">/ ay</span>
        </div>

        <ul className="mt-6 space-y-3 text-[13px] text-zinc-300">
          <li className="flex items-start gap-2.5">
            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Bilimsel araçlarla daha fazla mesaj</span>
          </li>
          <li className="flex items-start gap-2.5">
            <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Daha hızlı görsel ve dosya inceleme</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Daha geniş bellek ve dosya alanı</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Mic className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Daha uzun sesli bilim sohbetleri</span>
          </li>
          <li className="flex items-start gap-2.5">
            <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Öncelikli site içeriği güncellemesi</span>
          </li>
        </ul>
      </div>

      <p className="mt-8 text-[11px] leading-relaxed text-zinc-500">
        Günlük araştırmalar ve öğrenciler için ideal başlangıç seviyesi.
      </p>
    </section>
  );

  const plusCard = (
    <section
      aria-label="Plus planı"
      className="flex flex-col justify-between rounded-2xl border border-[#245BA8]/60 bg-gradient-to-b from-[#0E2649] via-[#0B1D38] to-[#081529] p-6"
    >
      <div>
        <div className="text-[14px] font-medium text-blue-200">Plus</div>
        <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
          Kişiselleştirilmiş yapay zeka
        </h3>
        <p className="mt-1 text-[13px] text-blue-100/75">
          Günlük bilim araştırması ve derin çalışma için tasarlandı.
        </p>

        <div className="mt-5">
          {renderPlanButton('plus', 'Plus', 'blue')}
        </div>

        <div className="mt-5 flex items-baseline gap-1 font-mono tabular-nums">
          <span className="text-sm text-blue-200/80 self-start mt-1">$</span>
          <span className="text-[30px] font-semibold leading-none text-white">20</span>
          <span className="text-[13px] text-blue-200/75">/ ay</span>
        </div>

        <ul className="mt-6 space-y-3 text-[13px] text-zinc-100">
          <li className="flex items-start gap-2.5">
            <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Karmaşık bilimsel görevler için gelişmiş akıl yürütme</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Bot className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Özel site notlarıyla kişiselleşen asistan</span>
          </li>
          <li className="flex items-start gap-2.5">
            <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Yüksek doğruluklu grafik ve belge analizi</span>
          </li>
          <li className="flex items-start gap-2.5">
            <FolderKanban className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Arşiv ve dosyalar üzerinde çoklu kaynak tarama</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Simülasyon ve bilimsel kod analizi desteği</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Genişletilmiş bağlam belleği ve 20 GB depolama</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Çalışmalarını düzenlemek için arşiv projeleri</span>
          </li>
          <li className="flex items-start gap-2.5">
            <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Astrofizik ve veri analizi araçları</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span>Kesintisiz ve reklamsız deneyim</span>
          </li>
        </ul>
      </div>

      <p className="mt-8 text-[11px] leading-relaxed text-blue-200/60">
        Derin düşünme modu ve geniş kaynak bağlamıyla yüksek kullanım limitleri sunuluyor.
      </p>
    </section>
  );

  const proCard = (
    <section
      aria-label="Pro planı"
      className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#1D1D20] p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] font-medium text-zinc-200">Pro</span>
          <div
            role="group"
            aria-label="Pro kapasite seçimi"
            className="inline-flex items-center rounded-full bg-[#121215] p-0.5 border border-white/[0.08]"
          >
            {([100, 200, 500] as ProCapacity[]).map((cap) => {
              const active = proCapacity === cap;
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => setProCapacity(cap)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors ${
                    active
                      ? 'bg-[#2C2C32] text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cap}
                </button>
              );
            })}
          </div>
        </div>

        <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
          En üst seviye zekâ
        </h3>
        <p className="mt-1 text-[13px] text-zinc-400">
          En güçlü bilimsel akıl yürütme ve araştırma kapasitesi.
        </p>

        <div className="mt-5">
          {renderPlanButton('pro', `Pro (${proCapacity})`, 'white')}
        </div>

        <div className="mt-5 flex items-baseline gap-1 font-mono tabular-nums">
          <span className="text-sm text-zinc-400 self-start mt-1">$</span>
          <span className="text-[30px] font-semibold leading-none text-white">
            {PRO_PRICES[proCapacity]}
          </span>
          <span className="text-[13px] text-zinc-400">/ ay</span>
        </div>

        <ul className="mt-6 space-y-3 text-[13px] text-zinc-300">
          <li className="flex items-start gap-2.5">
            <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>En yetenekli, en üst seviye araştırma modeli</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Gauge className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Aylık {proCapacity}x yoğun bilimsel analiz kapasitesi</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>İleri düzey simülasyon ve veri çözümleme</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Maksimum bellek ve 100 GB arşiv alanı</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Yeni bilimsel araçlara ve özelliklere erken erişim</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>Kesintisiz ve reklamsız deneyim</span>
          </li>
        </ul>
      </div>

      <p className="mt-8 text-[11px] leading-relaxed text-zinc-500">
        Sınırsız kullanım, kötüye kullanıma karşı koruma önlemlerine tabidir. Akademik ve yoğun araştırmalar için yüksek kapasite.
      </p>
    </section>
  );

  const businessCard = (
    <section
      aria-label="Business planı"
      className="overflow-hidden rounded-2xl border border-[#245BA8]/60 bg-gradient-to-b from-[#0E2649] via-[#0B1D38] to-[#081529] flex flex-col justify-between"
    >
      <div>
        <div className="bg-[#0A84FF] px-4 py-1.5 text-center text-[11.5px] font-medium text-white">
          31 Aralık gün sonuna kadar Hızlı mod için ek ücret yok
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-medium text-blue-200">Business</span>
            <div
              role="group"
              aria-label="Faturalama dönemi"
              className="inline-flex items-center rounded-full bg-[#09182E] p-0.5 border border-white/10"
            >
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  billingCycle === 'yearly'
                    ? 'bg-[#2C466B] text-white'
                    : 'text-blue-200/70 hover:text-white'
                }`}
              >
                Yıllık
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  billingCycle === 'monthly'
                    ? 'bg-[#2C466B] text-white'
                    : 'text-blue-200/70 hover:text-white'
                }`}
              >
                Aylık
              </button>
            </div>
          </div>

          <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
            Büyüyen ekipler için
          </h3>
          <p className="mt-1 text-[13px] text-blue-100/75">
            Araştırma ve yayın bağlamıyla güvenli bir çalışma alanı
          </p>

          <div className="mt-5">
            {renderPlanButton('business', 'Business', 'blue')}
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-[#0A1A33]/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-medium text-white">
                  Standart kullanıcı hakkı
                </div>
                <div className="text-[11px] text-blue-200/65">
                  Günlük editör ve yazar işleri için ideal
                </div>
              </div>
              <div className="font-mono text-[13px] tabular-nums text-white whitespace-nowrap">
                <span className="font-semibold">
                  ${billingCycle === 'yearly' ? 20 : 25}
                </span>{' '}
                <span className="text-blue-200/70">/ ay</span>
              </div>
            </div>

            <div className="border-t border-white/[0.08] pt-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-medium text-white">
                  Premium kullanıcı hakkı
                </div>
                <div className="text-[11px] text-blue-200/65">
                  Daha fazla kullanım, kesintisiz araştırma
                </div>
              </div>
              <div className="font-mono text-[13px] tabular-nums text-white whitespace-nowrap">
                <span className="font-semibold">
                  ${billingCycle === 'yearly' ? 100 : 120}
                </span>{' '}
                <span className="text-blue-200/70">/ ay</span>
              </div>
            </div>
          </div>

          <ul className="mt-5 space-y-2.5 text-[13px] text-zinc-100">
            <li className="flex items-start gap-2.5">
              <Bot className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Ekip içi paylaşılan bilim asistanı ve özel notlar</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Yayın ve içerik projelerini düzenlemek için ortak arşiv</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Güvenli ekip erişimi ve çok faktörlü oturum koruması</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Google Workspace, GitHub ve yayın akışlarıyla uyum</span>
            </li>
            <li className="flex items-start gap-2.5">
              <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Kullanım analizleri ve ekip kota kontrolleri</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Merkezi faturalama ve yönetim paneli</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Ekip verileri varsayılan olarak model eğitiminde kullanılmaz</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Farklı yazar ve araştırmacı rollerini bir arada kullanma</span>
            </li>
          </ul>
        </div>
      </div>

      <p className="px-6 pb-6 pt-2 text-[11px] leading-relaxed text-blue-200/60">
        En fazla 200 çalışan için. Sınırsız kullanım, kötüye kullanımı önleyici tedbirlere tabidir.
      </p>
    </section>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#18181B] text-zinc-100"
    >
      {/* Close Button Top-Right */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Plan penceresini kapat"
        className="fixed right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="mx-auto flex min-h-full max-w-[1260px] flex-col items-center px-4 py-10 sm:px-8">
        <h2
          id="upgrade-modal-title"
          className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-white text-center"
        >
          Planını yükselt
        </h2>

        {/* Segmented Kişisel | Business Switch */}
        <div
          role="tablist"
          aria-label="Plan kategorisi"
          className="mt-5 inline-flex items-center rounded-full border border-white/[0.08] bg-[#242428] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === 'personal'}
            onClick={() => setCategory('personal')}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
              category === 'personal'
                ? 'bg-[#3A3A40] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Kişisel
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={category === 'business'}
            onClick={() => setCategory('business')}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
              category === 'business'
                ? 'bg-[#3A3A40] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Business
          </button>
        </div>

        {confirmationText && (
          <div
            role="status"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/15 px-4 py-1.5 text-xs font-medium text-blue-200"
          >
            <Check className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            <span>{confirmationText}</span>
          </div>
        )}

        {/* Plan Grid */}
        {category === 'personal' ? (
          <>
            <div
              className={`mt-8 grid w-full gap-4 items-stretch ${
                showAllPersonal
                  ? 'max-w-[1180px] grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
                  : 'max-w-[920px] grid-cols-1 lg:grid-cols-3'
              }`}
            >
              {freeCard}
              {showAllPersonal && goCard}
              {plusCard}
              {proCard}
            </div>

            <button
              type="button"
              onClick={() => setShowAllPersonal((prev) => !prev)}
              className="mt-7 text-[13px] font-medium text-zinc-300 underline decoration-zinc-500 underline-offset-4 hover:text-white transition-colors"
            >
              {showAllPersonal ? 'Daha az plan gör' : 'Tüm planları gör'}
            </button>
          </>
        ) : (
          <>
            <div className="mt-8 grid w-full max-w-[680px] grid-cols-1 gap-4 md:grid-cols-2 items-stretch">
              {freeCard}
              {businessCard}
            </div>

            <div className="mt-7 flex flex-col items-center text-center text-[12px] text-zinc-400">
              <Users className="mb-1.5 h-4 w-4 text-zinc-400" aria-hidden="true" />
              <span>İşletmen için daha fazla yeteneğe mi ihtiyacın var?</span>
              <a
                href="mailto:kurumsal@vexa.ai?subject=Vexa%20Kurumsal%20Bilgi%20Talebi"
                className="mt-0.5 text-zinc-200 underline decoration-zinc-500 underline-offset-4 hover:text-white transition-colors"
              >
                Vexa Kurumsal ile iletişime geç
              </a>
            </div>
          </>
        )}
      </div>

      {pendingCheckout && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto"
          onClick={() => {
            if (isProcessingPayment) return;
            setPendingCheckout(null);
            clearCardForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="my-auto max-h-[92vh] w-full max-w-[780px] overflow-y-auto rounded-2xl border border-white/15 bg-[#151518] text-zinc-100 shadow-2xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-[290px_1fr]">
              {/* Left Column: Order Summary */}
              <div className="flex flex-col justify-between border-b border-white/[0.08] bg-[#101013] p-6 md:border-b-0 md:border-r">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sky-400">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Vexa Güvenli Ödeme</span>
                  </div>

                  <h3
                    id="checkout-dialog-title"
                    className="mt-3 font-display text-[22px] font-semibold tracking-tight text-white"
                  >
                    Vexa {pendingCheckout.label}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-zinc-400">
                    {pendingCheckout.cadenceLabel}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1 font-mono tabular-nums">
                    <span className="text-[32px] font-semibold leading-none text-white">
                      ${pendingCheckout.priceNumeric}
                    </span>
                    <span className="text-[13px] text-zinc-400">/ ay</span>
                  </div>

                  <div className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-4 text-[13px]">
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Ara toplam</span>
                      <span className="font-mono tabular-nums">
                        {formatTurkishCurrency(pendingCheckout.priceNumeric)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>KDV (dahil)</span>
                      <span className="font-mono tabular-nums">$0,00</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/[0.08] pt-2.5 font-semibold text-white">
                      <span>Bugün ödenecek</span>
                      <span className="font-mono tabular-nums">
                        {formatTurkishCurrency(pendingCheckout.priceNumeric)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-3 text-[11.5px] leading-relaxed text-emerald-200/90">
                  Tam kart numaranız ve CVC kodunuz yalnızca anlık doğrulama için kullanılır, veritabanına veya cihaz depolamasına <strong>asla kaydedilmez</strong>.
                </div>
              </div>

              {/* Right Column: Payment Form */}
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-[16px] font-semibold text-white">
                      Ödeme bilgileri
                    </h4>
                    <p className="mt-0.5 text-[12px] text-zinc-400">
                      Kartınızı girin veya kayıtlı bir yöntem seçin (demo doğrulama)
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isProcessingPayment}
                    onClick={() => {
                      setPendingCheckout(null);
                      clearCardForm();
                    }}
                    aria-label="Ödeme penceresini kapat"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-40 transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Method Switch Tabs */}
                {billingState.paymentMethods.length > 0 && (
                  <div
                    role="tablist"
                    aria-label="Ödeme yöntemi"
                    className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-black/40 p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={checkoutTab === 'new-card'}
                      onClick={() => {
                        setCheckoutTab('new-card');
                        setCheckoutError(null);
                      }}
                      className={`rounded-lg py-1.5 text-[12.5px] font-medium transition-colors ${
                        checkoutTab === 'new-card'
                          ? 'bg-white/[0.12] text-white'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Yeni kart
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={checkoutTab === 'saved-card'}
                      onClick={() => {
                        setCheckoutTab('saved-card');
                        setCheckoutError(null);
                      }}
                      className={`rounded-lg py-1.5 text-[12.5px] font-medium transition-colors ${
                        checkoutTab === 'saved-card'
                          ? 'bg-white/[0.12] text-white'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Kayıtlı yöntemler ({billingState.paymentMethods.length})
                    </button>
                  </div>
                )}

                <form onSubmit={handleConfirmTestPayment} className="mt-4 space-y-3.5">
                  {checkoutTab === 'saved-card' &&
                  billingState.paymentMethods.length > 0 ? (
                    <div className="space-y-2">
                      {billingState.paymentMethods.map((method) => {
                        const selected = selectedSavedMethodId === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => {
                              setSelectedSavedMethodId(method.id);
                              setCheckoutError(null);
                            }}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                              selected
                                ? 'border-sky-500/70 bg-sky-500/10 text-white'
                                : 'border-white/10 bg-black/30 text-zinc-300 hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <CreditCard
                                className="h-4 w-4 shrink-0 text-sky-400"
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <div className="truncate text-[13px] font-medium text-white">
                                  {method.brandLabel}
                                  {method.last4 ? ` •••• ${method.last4}` : ''}
                                </div>
                                {method.expMonth && method.expYear && (
                                  <div className="text-[11.5px] text-zinc-400 font-mono tabular-nums">
                                    SKT: {method.expMonth}/{method.expYear}
                                  </div>
                                )}
                              </div>
                            </div>
                            {selected && (
                              <Check
                                className="h-4 w-4 shrink-0 text-sky-400"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="checkout-holder"
                            className="text-[12px] font-medium text-zinc-300"
                          >
                            Kart üzerindeki ad
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setCardHolder('Berk Kartal');
                              setCardNumber('4242 4242 4242 4242');
                              setCardExpiry('12 / 29');
                              setCardCvc('424');
                              if (!billingAddress.trim()) {
                                setBillingAddress('Atatürk Bulvarı No: 42, Ankara');
                              }
                              setCheckoutError(null);
                            }}
                            className="text-[11.5px] font-medium text-sky-400 hover:text-sky-300 transition-colors"
                          >
                            Örnek test kartı doldur
                          </button>
                        </div>
                        <input
                          id="checkout-holder"
                          type="text"
                          autoComplete="off"
                          value={cardHolder}
                          onChange={(e) => {
                            setCardHolder(e.target.value);
                            if (checkoutError) setCheckoutError(null);
                          }}
                          placeholder="Ad Soyad"
                          className="w-full rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-sky-500/70 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-card"
                          className="block text-[12px] font-medium text-zinc-300 mb-1.5"
                        >
                          Kart numarası
                        </label>
                        <div className="relative">
                          <CreditCard
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                            aria-hidden="true"
                          />
                          <input
                            id="checkout-card"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => {
                              setCardNumber(formatCardNumberInput(e.target.value));
                              if (checkoutError) setCheckoutError(null);
                            }}
                            placeholder="4242 4242 4242 4242"
                            className="w-full rounded-xl border border-white/12 bg-black/45 py-2.5 pl-10 pr-24 font-mono tabular-nums text-[13.5px] text-white placeholder:text-zinc-500 focus:border-sky-500/70 focus:outline-none"
                          />
                          {cardNumber.replace(/\D/g, '').length > 0 && (
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-300">
                              {detectCardBrand(cardNumber).brandLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="checkout-expiry"
                            className="block text-[12px] font-medium text-zinc-300 mb-1.5"
                          >
                            Son kullanma
                          </label>
                          <input
                            id="checkout-expiry"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={7}
                            value={cardExpiry}
                            onChange={(e) => {
                              setCardExpiry(formatExpiryInput(e.target.value));
                              if (checkoutError) setCheckoutError(null);
                            }}
                            placeholder="AA / YY"
                            className="w-full rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 font-mono tabular-nums text-[13.5px] text-white placeholder:text-zinc-500 focus:border-sky-500/70 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="checkout-cvc"
                            className="block text-[12px] font-medium text-zinc-300 mb-1.5"
                          >
                            Güvenlik kodu (CVC)
                          </label>
                          <div className="relative">
                            <input
                              id="checkout-cvc"
                              type={showCvc ? 'text' : 'password'}
                              inputMode="numeric"
                              autoComplete="off"
                              maxLength={4}
                              value={cardCvc}
                              onChange={(e) => {
                                setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
                                if (checkoutError) setCheckoutError(null);
                              }}
                              placeholder="424"
                              className="w-full rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 pr-10 font-mono tabular-nums text-[13.5px] text-white placeholder:text-zinc-500 focus:border-sky-500/70 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowCvc((prev) => !prev)}
                              aria-label={showCvc ? 'CVC gizle' : 'CVC göster'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white"
                            >
                              {showCvc ? (
                                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="checkout-country"
                            className="block text-[12px] font-medium text-zinc-300 mb-1.5"
                          >
                            Ülke
                          </label>
                          <select
                            id="checkout-country"
                            value={billingCountry}
                            onChange={(e) => setBillingCountry(e.target.value)}
                            className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2.5 text-[13px] text-white focus:border-sky-500/70 focus:outline-none"
                          >
                            {BILLING_COUNTRIES.map((country) => (
                              <option key={country} value={country}>
                                {country}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="checkout-address"
                            className="block text-[12px] font-medium text-zinc-300 mb-1.5"
                          >
                            Fatura adresi (isteğe bağlı)
                          </label>
                          <input
                            id="checkout-address"
                            type="text"
                            autoComplete="off"
                            value={billingAddress}
                            onChange={(e) => setBillingAddress(e.target.value)}
                            placeholder="İlçe, Şehir"
                            className="w-full rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 text-[13px] text-white placeholder:text-zinc-500 focus:border-sky-500/70 focus:outline-none"
                          />
                        </div>
                      </div>

                      <label className="flex items-start gap-2.5 pt-0.5 text-[12px] text-zinc-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={saveCardMeta}
                          onChange={(e) => setSaveCardMeta(e.target.checked)}
                          className="mt-0.5 h-3.5 w-3.5 accent-sky-500 rounded"
                        />
                        <span>
                          Gelecek işlemler için yalnızca kartın markasını ve son 4 hanesini kaydet
                        </span>
                      </label>
                    </>
                  )}

                  {checkoutError && (
                    <p role="alert" className="text-[12px] text-rose-400">
                      {checkoutError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={() => {
                        setPendingCheckout(null);
                        clearCardForm();
                      }}
                      className="rounded-xl border border-white/15 px-4 py-2.5 text-[12.5px] font-medium text-zinc-300 hover:bg-white/[0.06] disabled:opacity-40 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      disabled={isProcessingPayment}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#2393FF] disabled:opacity-70 transition-colors"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isProcessingPayment
                          ? 'Ödeme onaylanıyor…'
                          : `${formatTurkishCurrency(pendingCheckout.priceNumeric)} Öde ve Yükselt`}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {checkoutSuccess && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => {
            setCheckoutSuccess(null);
            onClose();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-success-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-2xl border border-white/15 bg-[#151518] p-6 text-center text-zinc-100 shadow-2xl"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3
              id="checkout-success-title"
              className="mt-4 font-display text-[20px] font-semibold text-white"
            >
              Vexa {checkoutSuccess.planLabel} aktif
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
              Ödemeniz onaylandı ve planınız hemen kullanıma açıldı. Fatura kaydınızı Ayarlar &gt; Faturalama ekranından inceleyebilirsiniz.
            </p>

            <div className="mt-5 space-y-2 rounded-xl border border-white/[0.08] bg-black/40 p-4 text-[12.5px]">
              <div className="flex items-center justify-between text-zinc-400">
                <span>Fatura no</span>
                <span className="font-mono text-zinc-200">
                  {checkoutSuccess.invoiceNumber}
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-400">
                <span>Ödeme yöntemi</span>
                <span className="text-zinc-200">
                  {checkoutSuccess.paymentSummary}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.08] pt-2 text-white font-semibold">
                <span>Toplam</span>
                <span className="font-mono tabular-nums">
                  {checkoutSuccess.amountLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCheckoutSuccess(null);
                onClose();
              }}
              className="mt-5 w-full rounded-xl bg-white py-2.5 text-[13.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
            >
              Sohbete dön
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
