import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  INVITE_EXPIRY_MS,
  TRUSTED_CONTACT_UPDATED_EVENT,
  loadTrustedContact,
  saveTrustedContact,
  type TrustedContactRecord,
} from '../lib/trustedContact.ts';
import { TrustedContactGuideModal } from './TrustedContactGuideModal.tsx';
import { TrustedContactModal } from './TrustedContactModal.tsx';

function formatShortDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

export function TrustedContactPanel() {
  const [contact, setContact] = useState<TrustedContactRecord | null>(() =>
    loadTrustedContact()
  );
  const [modalMode, setModalMode] = useState<'closed' | 'intro' | 'form'>(
    'closed'
  );
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    const sync = () => setContact(loadTrustedContact());
    window.addEventListener(TRUSTED_CONTACT_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(TRUSTED_CONTACT_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const handleSaveContact = (next: TrustedContactRecord) => {
    const saved = saveTrustedContact(next);
    setContact(saved);
    setModalMode('closed');
  };

  const handleRemoveContact = () => {
    saveTrustedContact(null);
    setContact(null);
  };

  const handleResendInvite = () => {
    if (!contact) return;
    const now = Date.now();
    const updated: TrustedContactRecord = {
      ...contact,
      status: 'pending_invite',
      invitedAt: now,
      expiresAt: now + INVITE_EXPIRY_MS,
    };
    setContact(saveTrustedContact(updated));
  };

  const handleToggleDemoActivation = () => {
    if (!contact) return;
    const updated: TrustedContactRecord = {
      ...contact,
      status: contact.status === 'active' ? 'pending_invite' : 'active',
    };
    setContact(saveTrustedContact(updated));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Güvenilir kişi
        </h1>
      </div>

      <div className="border-t border-white/[0.08] pt-5 space-y-4">
        <p className="text-[13.5px] leading-relaxed text-zinc-200">
          Güvenilir bir kişinin olması, seni iyi tanıyan birinden destek almanı
          kolaylaştırabilir.
        </p>
        <p className="text-[13px] leading-relaxed text-zinc-400">
          İleride Vexa ile intihar hakkında yaptığın bir konuşma,
          güvenliğinle ilgili ciddi bir endişe uyandırırsa nasıl olduğunu
          sorabilmesi için güvenilir kişine otomatik olarak bildirim
          gönderebiliriz. Bu kişinin katılabilmek için en az 18 yaşında olması
          gerekir.{' '}
          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            className="text-zinc-200 underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded transition-colors"
          >
            Daha fazla bilgi
          </button>
        </p>

        {!contact ? (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setModalMode('intro')}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.12] bg-[#1E1E22] px-4 text-[13px] font-medium text-white hover:bg-[#27272D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
            >
              <Plus className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
              <span>Kişi ekle</span>
            </button>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-white/[0.10] bg-[#0B0B0D] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[15px] font-semibold text-white">
                    {contact.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[12px] font-medium ${
                      contact.status === 'active'
                        ? 'text-emerald-400'
                        : 'text-amber-300'
                    }`}
                  >
                    {contact.status === 'active' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Onaylandı · Etkin</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Davet gönderildi · Yanıt bekleniyor</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[12.5px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                    <span>{contact.email}</span>
                  </span>
                  {contact.phone && (
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                      <span>{contact.phone}</span>
                    </span>
                  )}
                </div>

                <p className="pt-1 text-[12px] text-zinc-500 font-mono tabular-nums">
                  {contact.status === 'active'
                    ? `Etkinleştirildi: ${formatShortDate(contact.invitedAt)}`
                    : `Son davet: ${formatShortDate(contact.invitedAt)} · Geçerlilik: ${formatShortDate(contact.expiresAt)}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalMode('form')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1E1E22] px-3 text-[12px] font-medium text-zinc-100 hover:bg-[#27272D] transition-colors"
                >
                  <Pencil className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                  <span>Değiştir</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemoveContact}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1E1E22] px-3 text-[12px] font-medium text-rose-300 hover:bg-rose-500/15 transition-colors"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Kaldır</span>
                </button>
              </div>
            </div>

            {contact.status === 'pending_invite' && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3 text-[12px] text-zinc-400">
                <span>
                  Davet edilen kişi 7 gün içinde onayladığında güvenilir kişi
                  durumuna geçer.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResendInvite}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-white/[0.12] px-2.5 text-[11.5px] font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Daveti yenile</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleDemoActivation}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11.5px] font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                  >
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>Onaylandı olarak işaretle</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {modalMode !== 'closed' && (
        <TrustedContactModal
          initialStep={modalMode === 'form' ? 'form' : 'intro'}
          existingContact={modalMode === 'form' ? contact : null}
          onSaveContact={handleSaveContact}
          onOpenGuide={() => setIsGuideOpen(true)}
          onClose={() => setModalMode('closed')}
        />
      )}

      {isGuideOpen && (
        <TrustedContactGuideModal
          hasContact={Boolean(contact)}
          onStartAddContact={() => setModalMode('intro')}
          onClose={() => setIsGuideOpen(false)}
        />
      )}
    </div>
  );
}
