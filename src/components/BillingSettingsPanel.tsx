import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  CreditCard,
  MoreHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  addCardPaymentMethod,
  addExpressWalletMethod,
  loadBillingSettings,
  removePaymentMethod,
  saveBillingSettings,
  setDefaultPaymentMethod,
  updateBillingProfile,
  type BillingSettingsState,
  type BillingTransaction,
  type PaymentMethodItem,
} from '../lib/billingSettings.ts';
import type { PlanTier } from '../types/chat.ts';
import {
  AddPaymentMethodModal,
  EditBillingProfileModal,
  InvoiceReceiptModal,
} from './BillingModals.tsx';

interface BillingSettingsPanelProps {
  activePlan: PlanTier;
  onOpenUpgrade: () => void;
}

const PLAN_SUMMARY: Record<PlanTier, { title: string; subtitle: string }> = {
  free: {
    title: 'Vexa Ücretsiz',
    subtitle: 'Günlük görevler için akıl yürütme düzeyi',
  },
  go: {
    title: 'Vexa Go',
    subtitle: 'Daha hızlı yanıtlar ve günlük genişletilmiş kullanım',
  },
  plus: {
    title: 'Vexa Plus',
    subtitle: 'Gelişmiş üretim, hızlı yanıt ve öncelikli erişim',
  },
  pro: {
    title: 'Vexa Pro',
    subtitle: 'Araştırma düzeyinde sınırsız akıl yürütme ve kapasite',
  },
  business: {
    title: 'Vexa Kurumsal',
    subtitle: 'Ekip çalışma alanları, yönetim denetimi ve öncelikli SLA',
  },
};

function PaymentMethodIcon({ method }: { method: PaymentMethodItem }) {
  if (method.brand === 'apple_pay') {
    return (
      <div className="flex h-7 w-10 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white text-[10px] font-bold text-black">
        Pay
      </div>
    );
  }
  if (method.brand === 'google_pay') {
    return (
      <div className="flex h-7 w-10 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white text-[10px] font-semibold text-zinc-800">
        G Pay
      </div>
    );
  }
  return (
    <div className="flex h-7 w-10 shrink-0 items-center justify-center rounded-md border border-white/12 bg-[#19191C] text-zinc-300">
      <CreditCard className="h-4 w-4" aria-hidden="true" />
    </div>
  );
}

export function BillingSettingsPanel({
  activePlan,
  onOpenUpgrade,
}: BillingSettingsPanelProps) {
  const [billing, setBilling] = useState<BillingSettingsState>(() =>
    loadBillingSettings()
  );
  const [selectedTx, setSelectedTx] = useState<BillingTransaction | null>(null);
  const [isAddMethodOpen, setIsAddMethodOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [openMethodMenuId, setOpenMethodMenuId] = useState<string | null>(null);

  const methodMenuRef = useRef<HTMLDivElement | null>(null);

  const commitBilling = (next: BillingSettingsState) => {
    setBilling(next);
    saveBillingSettings(next);
  };

  useEffect(() => {
    if (!openMethodMenuId) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        methodMenuRef.current &&
        !methodMenuRef.current.contains(event.target as Node)
      ) {
        setOpenMethodMenuId(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMethodMenuId(null);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMethodMenuId]);

  const planInfo = PLAN_SUMMARY[activePlan] ?? PLAN_SUMMARY.free;

  return (
    <div className="space-y-8">
      {/* Page Title & Active Plan */}
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-white">
          Faturalama
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">
          Abonelik ve ödeme bilgilerini gözden geçir
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.08] pb-6">
          <div>
            <div className="text-[14px] font-semibold text-white">{planInfo.title}</div>
            <div className="mt-0.5 text-[12.5px] text-zinc-400">
              {planInfo.subtitle}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenUpgrade}
            className="inline-flex h-8 w-fit items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.07] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.14] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Sparkles className="h-3.5 w-3.5 text-zinc-200" aria-hidden="true" />
            <span>Yükselt</span>
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <section aria-labelledby="billing-history-heading">
        <h2
          id="billing-history-heading"
          className="text-[14px] font-semibold text-white"
        >
          İşlem geçmişi
        </h2>

        <div className="mt-3 divide-y divide-white/[0.08] border-b border-white/[0.08]">
          {billing.transactions.map((tx) => {
            const isPaid = tx.status === 'paid';
            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => setSelectedTx(tx)}
                className="flex w-full flex-col gap-2 py-3 text-left transition-colors hover:bg-white/[0.03] sm:grid sm:grid-cols-[minmax(0,1.4fr)_minmax(96px,0.9fr)_minmax(90px,0.7fr)_minmax(72px,0.5fr)_20px] sm:items-center sm:gap-3 rounded-lg px-2 -mx-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span className="text-[13.5px] font-medium text-zinc-100 truncate">
                  {tx.planTitle}
                </span>

                <div className="flex items-center justify-between gap-3 sm:contents">
                  <span className="text-[13px] text-zinc-300 tabular-nums">
                    {tx.dateLabel}
                  </span>

                  <span>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11.5px] font-medium ${
                        isPaid
                          ? 'bg-white/[0.1] text-zinc-200'
                          : 'bg-[#252529] text-zinc-300'
                      }`}
                    >
                      {isPaid ? 'Ödendi' : 'Geçersiz'}
                    </span>
                  </span>

                  <span className="text-[13px] font-medium text-zinc-200 tabular-nums sm:text-right">
                    {tx.amountLabel}
                  </span>

                  <ChevronRight
                    className="h-4 w-4 text-zinc-400 sm:justify-self-end"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Billing Details */}
      <section aria-labelledby="billing-details-heading">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="billing-details-heading"
            className="text-[14px] font-semibold text-white"
          >
            Fatura bilgileri
          </h2>

          <button
            type="button"
            onClick={() => setIsEditProfileOpen(true)}
            className="inline-flex h-8 items-center rounded-full border border-white/12 bg-white/[0.06] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.12] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Düzenle
          </button>
        </div>

        <div className="mt-3 divide-y divide-white/[0.08] border-b border-white/[0.08] text-[13px]">
          <div className="py-3.5">
            <div className="font-medium text-white">Faturalama e-postası</div>
            <div className="mt-1 text-zinc-400 break-all">{billing.profile.email}</div>
          </div>

          <div className="py-3.5">
            <div className="font-medium text-white">Ad</div>
            <div className="mt-1 text-zinc-400">{billing.profile.name}</div>
          </div>

          <div className="py-3.5">
            <div className="font-medium text-white">Fatura adresi</div>
            <div className="mt-1 space-y-0.5 text-zinc-400">
              <div>{billing.profile.addressLine}</div>
              {billing.profile.cityPostal && <div>{billing.profile.cityPostal}</div>}
              <div>{billing.profile.country}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Methods */}
      <section aria-labelledby="billing-methods-heading">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="billing-methods-heading"
            className="text-[14px] font-semibold text-white"
          >
            Ödeme yöntemleri
          </h2>

          <button
            type="button"
            onClick={() => setIsAddMethodOpen(true)}
            className="inline-flex h-8 items-center rounded-full border border-white/12 bg-white/[0.06] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.12] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Yeni ekle
          </button>
        </div>

        <div className="mt-3 divide-y divide-white/[0.08]">
          {billing.paymentMethods.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/12 px-4 py-5 text-[13px] text-zinc-400">
              Henüz kayıtlı ödeme yöntemi yok. Eklemek için &ldquo;Yeni ekle&rdquo;ye tıklayın.
            </div>
          ) : (
            billing.paymentMethods.map((method) => {
              const isMenuOpen = openMethodMenuId === method.id;
              return (
                <div
                  key={method.id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PaymentMethodIcon method={method} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13.5px] font-medium text-white">
                          {method.brandLabel}
                        </span>
                        {method.isDefault && (
                          <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10.5px] font-medium text-zinc-300">
                            Varsayılan
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[12.5px] text-zinc-400 tabular-nums">
                        {method.last4
                          ? `•••• ${method.last4}`
                          : method.walletLabel ?? 'Kayıtlı cüzdan'}
                      </div>
                    </div>
                  </div>

                  <div
                    ref={isMenuOpen ? methodMenuRef : undefined}
                    className="relative shrink-0"
                  >
                    <button
                      type="button"
                      aria-label={`${method.brandLabel} seçenekleri`}
                      aria-expanded={isMenuOpen}
                      onClick={() =>
                        setOpenMethodMenuId((prev) =>
                          prev === method.id ? null : method.id
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                    </button>

                    {isMenuOpen && (
                      <div
                        role="menu"
                        className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-white/12 bg-[#1D1D21] p-1 shadow-2xl"
                      >
                        {!method.isDefault && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              commitBilling(setDefaultPaymentMethod(billing, method.id));
                              setOpenMethodMenuId(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white"
                          >
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span>Varsayılan yap</span>
                          </button>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            commitBilling(removePaymentMethod(billing, method.id));
                            setOpenMethodMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] text-rose-300 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Kaldır</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {selectedTx && (
        <InvoiceReceiptModal
          transaction={selectedTx}
          profile={billing.profile}
          onClose={() => setSelectedTx(null)}
        />
      )}

      {isAddMethodOpen && (
        <AddPaymentMethodModal
          defaultName={billing.profile.name}
          defaultCountry={billing.profile.country}
          onAddCard={(validated) => {
            commitBilling(addCardPaymentMethod(billing, validated));
            setIsAddMethodOpen(false);
          }}
          onAddExpressWallet={(wallet) => {
            commitBilling(addExpressWalletMethod(billing, wallet));
            setIsAddMethodOpen(false);
          }}
          onClose={() => setIsAddMethodOpen(false)}
        />
      )}

      {isEditProfileOpen && (
        <EditBillingProfileModal
          profile={billing.profile}
          onSave={(nextProfile) => {
            commitBilling(updateBillingProfile(billing, nextProfile));
            setIsEditProfileOpen(false);
          }}
          onClose={() => setIsEditProfileOpen(false)}
        />
      )}
    </div>
  );
}
