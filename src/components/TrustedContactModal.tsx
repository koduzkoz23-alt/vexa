import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Plus, X } from 'lucide-react';
import {
  createTrustedContactRecord,
  validateTrustedContactInput,
  type TrustedContactRecord,
} from '../lib/trustedContact.ts';

interface TrustedContactModalProps {
  initialStep?: 'intro' | 'form';
  existingContact: TrustedContactRecord | null;
  onSaveContact: (record: TrustedContactRecord) => void;
  onOpenGuide: () => void;
  onClose: () => void;
}

function UserHeartEmblem() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-6 w-6 text-white"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9.5" cy="7.5" r="3" />
      <path d="M4 18.5c0-2.6 2.3-4.5 5.5-4.5 1.1 0 2.1.25 3 .7" />
      <path d="M17.2 19.2c-1.8-1.2-3.2-2.55-3.2-4.1a2 2 0 0 1 3.2-1.55 2 2 0 0 1 3.2 1.55c0 1.55-1.4 2.9-3.2 4.1Z" />
    </svg>
  );
}

export function TrustedContactModal({
  initialStep = 'intro',
  existingContact,
  onSaveContact,
  onOpenGuide,
  onClose,
}: TrustedContactModalProps) {
  const [step, setStep] = useState<'intro' | 'form'>(initialStep);
  const [openAccordion, setOpenAccordion] = useState<
    'expect' | 'who' | null
  >(null);

  const [name, setName] = useState(existingContact?.name ?? '');
  const [email, setEmail] = useState(existingContact?.email ?? '');
  const [phone, setPhone] = useState(existingContact?.phone ?? '');
  const [consentAccepted, setConsentAccepted] = useState(
    existingContact?.consentAccepted ?? false
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    const check = validateTrustedContactInput({
      name,
      email,
      phone,
      consentAccepted,
    });
    if (!check.valid) {
      setFormError(check.error ?? 'Bilgileri kontrol edin.');
      return;
    }
    const nextRecord = createTrustedContactRecord({
      name,
      email,
      phone,
      consentAccepted,
    });
    onSaveContact(nextRecord);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trusted-contact-modal-title"
        className="relative z-10 w-full max-w-[440px] overflow-hidden rounded-[22px] border border-white/[0.10] bg-[#212124] shadow-[0_28px_72px_rgba(0,0,0,0.85)]"
      >
        {/* Top Iridescent Mesh Banner */}
        <div className="relative flex h-[116px] items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 440 116"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="tc-mesh-base" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F5B8A8" />
                <stop offset="48%" stopColor="#F4CEDE" />
                <stop offset="100%" stopColor="#9EDAF7" />
              </linearGradient>
              <radialGradient id="tc-mesh-glow-1" cx="0.22" cy="0.35" r="0.6">
                <stop offset="0%" stopColor="#F7A78B" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#F7A78B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="tc-mesh-glow-2" cx="0.78" cy="0.25" r="0.65">
                <stop offset="0%" stopColor="#48BFE3" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#48BFE3" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="tc-mesh-glow-3" cx="0.65" cy="0.88" r="0.55">
                <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#FCE7F3" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="440" height="116" fill="url(#tc-mesh-base)" />
            <rect width="440" height="116" fill="url(#tc-mesh-glow-1)" />
            <rect width="440" height="116" fill="url(#tc-mesh-glow-2)" />
            <rect width="440" height="116" fill="url(#tc-mesh-glow-3)" />
          </svg>

          <button
            type="button"
            onClick={onClose}
            aria-label="Güvenilir kişi ekleme penceresini kapat"
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/20 text-white hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-colors"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-black shadow-lg">
            <UserHeartEmblem />
          </div>
        </div>

        {/* Body */}
        {step === 'intro' ? (
          <div className="max-h-[calc(100vh-180px)] overflow-y-auto px-6 py-5">
            <h2
              id="trusted-contact-modal-title"
              className="text-[17px] font-semibold tracking-tight text-white"
            >
              Güvenilir kişi ekleme
            </h2>

            <div className="mt-3 space-y-3 text-[13px] leading-[1.6] text-zinc-300">
              <p>
                Her şey ağır geldiğinde yardım istemek zor olabilir. Bir{' '}
                <strong className="font-semibold text-white">
                  güvenilir kişinizin
                </strong>{' '}
                olması, sizi iyi tanıyan birinden destek almanızı kolaylaştırabilir.
              </p>
              <p>
                İleride Vexa ile intihar hakkında güvenliğiniz konusunda
                ciddi endişe uyandıracak şekilde konuşursanız sizinle iletişime geçip
                nasıl olduğunuzu sorabilmesi için güvenilir kişinize otomatik olarak
                bildirim gönderebiliriz.
              </p>
            </div>

            {/* Expandable Accordions */}
            <div className="mt-5 divide-y divide-white/[0.10] border-y border-white/[0.10]">
              {/* Seni neler bekliyor? */}
              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === 'expect'}
                  onClick={() =>
                    setOpenAccordion((cur) =>
                      cur === 'expect' ? null : 'expect'
                    )
                  }
                  className="flex w-full items-center justify-between gap-3 py-3 text-left text-[13px] font-semibold text-white hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
                >
                  <span>Seni neler bekliyor?</span>
                  {openAccordion === 'expect' ? (
                    <X className="h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden="true" />
                  ) : (
                    <Plus className="h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden="true" />
                  )}
                </button>

                {openAccordion === 'expect' && (
                  <div className="pb-3.5 space-y-2.5 text-[12.5px] leading-relaxed text-zinc-300">
                    <ul className="list-disc space-y-2 pl-4">
                      <li>
                        Birini güvenilir kişiniz olmaya davet edeceksiniz. Katılıp
                        katılmayacağına kendisi karar verebilir.
                      </li>
                      <li>
                        İleride desteğe ihtiyacınız olabileceğini düşünürsek bu kişiye
                        haber vereceğiz. Yalnızca genel nedeni, yani intihar konusunun
                        endişe uyandırabilecek bir şekilde gündeme geldiğini paylaşacak
                        ve onu sizinle iletişime geçip nasıl olduğunuzu sormaya teşvik
                        edeceğiz. Sohbetlerinizin ayrıntılarını veya dökümlerini
                        paylaşmayacağız.
                      </li>
                      <li>
                        Güvenilir kişinizin rolü, nasıl olduğunuzu sormak, sizi
                        dinlemek ve gerekirse ek destek bulmanıza yardımcı olmaktır.
                        Bu kişiden acil durumları yönetmesi veya tek destek kaynağınız
                        olması beklenmez.
                      </li>
                    </ul>
                    <button
                      type="button"
                      onClick={onOpenGuide}
                      className="inline-block text-[12.5px] text-zinc-200 underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
                    >
                      Daha fazla bilgi edin
                    </button>
                  </div>
                )}
              </div>

              {/* Kimler davet edilmeli? */}
              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === 'who'}
                  onClick={() =>
                    setOpenAccordion((cur) => (cur === 'who' ? null : 'who'))
                  }
                  className="flex w-full items-center justify-between gap-3 py-3 text-left text-[13px] font-semibold text-white hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
                >
                  <span>Kimler davet edilmeli?</span>
                  {openAccordion === 'who' ? (
                    <X className="h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden="true" />
                  ) : (
                    <Plus className="h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden="true" />
                  )}
                </button>

                {openAccordion === 'who' && (
                  <div className="pb-3.5 space-y-2.5 text-[12.5px] leading-relaxed text-zinc-300">
                    <ul className="list-disc space-y-2 pl-4">
                      <li>
                        Bir arkadaşınızı, aile üyenizi veya güvendiğiniz başka bir
                        yetişkini (18 yaş ve üzeri) güvenilir kişiniz olmaya davet
                        edebilirsiniz.
                      </li>
                      <li>
                        Dürüstçe konuşmaktan çekinmediğiniz ve size anlayışla yanıt
                        vereceğine güvendiğiniz birini seçin.
                      </li>
                      <li>
                        Güvenilir kişinizi istediğiniz zaman Vexa ayarlarından
                        değiştirebilir veya kaldırabilirsiniz.
                      </li>
                    </ul>
                    <button
                      type="button"
                      onClick={onOpenGuide}
                      className="inline-block text-[12.5px] text-zinc-200 underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
                    >
                      Daha fazla bilgi edin
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-full border border-white/[0.10] bg-[#2B2B30] px-4 text-[13px] font-medium text-white hover:bg-[#35353B] transition-colors"
              >
                Kapat
              </button>
              <button
                type="button"
                onClick={() => setStep('form')}
                className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Kişi ekle
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitForm}
            className="max-h-[calc(100vh-180px)] overflow-y-auto px-6 py-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              {!existingContact && (
                <button
                  type="button"
                  onClick={() => setStep('intro')}
                  aria-label="Önceki adıma dön"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <h2
                id="trusted-contact-modal-title"
                className="text-[17px] font-semibold tracking-tight text-white"
              >
                {existingContact
                  ? 'Güvenilir kişiyi düzenle'
                  : 'Güvenilir kişi bilgileri'}
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="tc-name-input"
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  Ad Soyad <span className="text-rose-400">*</span>
                </label>
                <input
                  id="tc-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Örn. Deniz Yılmaz"
                  className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#161619] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="tc-email-input"
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  E-posta adresi <span className="text-rose-400">*</span>
                </label>
                <input
                  id="tc-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="deniz@ornek.com"
                  className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#161619] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="tc-phone-input"
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  Telefon numarası{' '}
                  <span className="text-zinc-500">(isteğe bağlı, önerilir)</span>
                </label>
                <input
                  id="tc-phone-input"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="+90 555 000 00 00"
                  className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#161619] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#161619] p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => {
                    setConsentAccepted(e.target.checked);
                    setFormError(null);
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-white/20 bg-black accent-[#0285FF]"
                />
                <span className="text-[12px] leading-relaxed text-zinc-300">
                  Davet ettiğim kişinin en az 18 yaşında olduğunu ve ciddi bir
                  güvenlik endişesi durumunda bilgilendirilebileceğini onaylıyorum.
                </span>
              </label>
            </div>

            {formError && (
              <p role="alert" className="text-[12px] text-rose-400">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-full border border-white/[0.10] bg-[#2B2B30] px-4 text-[13px] font-medium text-white hover:bg-[#35353B] transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Değişiklikleri kaydet
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
