import { useState } from 'react';
import { Check, Copy, Link2, Trash2, X } from 'lucide-react';
import type {
  DataControlPreferences,
  SharedChatLink,
} from '../lib/dataControls.ts';
import type { Conversation } from '../types/chat.ts';

export type ActiveDataControlModal =
  | 'shared-links'
  | 'archive-all-confirm'
  | 'delete-all-confirm'
  | 'delete-ad-data-confirm'
  | 'cookie-prefs'
  | null;

interface DataControlsModalsProps {
  activeModal: ActiveDataControlModal;
  prefs: DataControlPreferences;
  sharedLinks: SharedChatLink[];
  conversations: Conversation[];
  onClose: () => void;
  onUpdatePrefs: (next: DataControlPreferences) => void;
  onCreateShareLink: (conv: Conversation) => void;
  onRevokeShareLink: (id: string) => void;
  onConfirmArchiveAll: () => void;
  onConfirmDeleteAll: () => void;
  onConfirmDeleteAdData: () => void;
  onOpenCookiePolicy: () => void;
  onOpenSharingGuide: () => void;
}

function ModalToggle({
  checked,
  disabled = false,
  label,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange?: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={disabled}
      disabled={disabled}
      aria-label={label}
      onClick={disabled ? undefined : onChange}
      className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        disabled
          ? 'bg-[#0A84FF]/55 cursor-not-allowed'
          : checked
            ? 'bg-[#0A84FF]'
            : 'bg-[#2E2E34]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full shadow transition-transform ${
          disabled ? 'bg-zinc-200' : 'bg-white'
        } ${checked ? 'translate-x-[19px]' : 'translate-x-[3px]'}`}
      />
    </button>
  );
}

export function DataControlsModals({
  activeModal,
  prefs,
  sharedLinks,
  conversations,
  onClose,
  onUpdatePrefs,
  onCreateShareLink,
  onRevokeShareLink,
  onConfirmArchiveAll,
  onConfirmDeleteAll,
  onConfirmDeleteAdData,
  onOpenCookiePolicy,
  onOpenSharingGuide,
}: DataControlsModalsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!activeModal) return null;

  const shareableConversations = conversations.filter(
    (conv) => conv.messages.length > 0 && !conv.archived
  );

  const handleCopyUrl = async (item: SharedChatLink) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const titleMap: Record<Exclude<ActiveDataControlModal, null>, string> = {
    'shared-links': 'Paylaşılan bağlantılar',
    'archive-all-confirm': 'Tüm sohbetleri arşivle',
    'delete-all-confirm': 'Tüm sohbetleri sil',
    'delete-ad-data-confirm': 'Reklam verilerini sil',
    'cookie-prefs': 'Çerez tercihleri',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-control-modal-title"
        className={`relative z-10 w-full rounded-3xl border border-white/10 bg-[#1B1B1E] p-5 sm:p-6 shadow-2xl space-y-4 ${
          activeModal === 'shared-links'
            ? 'max-w-[520px] min-h-[430px] flex flex-col'
            : activeModal === 'cookie-prefs'
              ? 'max-w-[460px]'
              : 'max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2
            id="data-control-modal-title"
            className="text-[16px] font-semibold text-white"
          >
            {titleMap[activeModal]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {activeModal === 'shared-links' && (
          <div className="flex flex-1 flex-col gap-4">
            <p className="text-[12.5px] leading-relaxed text-zinc-300">
              Paylaşılan bağlantıya sahip herkes paylaşılan görseli, mesajı, sohbeti veya zamanlanmış
              görevi görüntüleyebilir. Paylaşılan bir bağlantının silinmesi, başkalarının bu
              içeriği görüntülemesini engeller. Orijinal içeriğin silinmez.{' '}
              <button
                type="button"
                onClick={onOpenSharingGuide}
                className="text-zinc-200 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
              >
                Daha fazla bilgi edin
              </button>
            </p>

            {sharedLinks.length === 0 ? (
              <div className="flex flex-1 items-center justify-center py-10 text-center text-[12.5px] text-zinc-400">
                Paylaşılan bağlantın yok
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-[#121215]">
                {sharedLinks.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-white">
                        {link.title}
                      </div>
                      <div className="truncate text-[11.5px] text-zinc-500">{link.url}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleCopyUrl(link)}
                        aria-label={`${link.title} bağlantısını kopyala`}
                        className="inline-flex h-7 items-center gap-1 rounded-full border border-white/15 px-2.5 text-[11.5px] text-zinc-200 hover:bg-white/[0.08]"
                      >
                        {copiedId === link.id ? (
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{copiedId === link.id ? 'Kopyalandı' : 'Kopyala'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRevokeShareLink(link.id)}
                        aria-label={`${link.title} bağlantısını kaldır`}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {shareableConversations.length > 0 && (
              <div className="mt-auto flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#141417] px-3.5 py-2.5">
                <span className="truncate text-[12px] text-zinc-300">
                  Son sohbet için bağlantı oluştur: {shareableConversations[0].title}
                </span>
                <button
                  type="button"
                  onClick={() => onCreateShareLink(shareableConversations[0])}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white px-3 text-[11.5px] font-semibold text-black hover:bg-zinc-200 shrink-0"
                >
                  <Link2 className="h-3 w-3" aria-hidden="true" />
                  <span>Oluştur</span>
                </button>
              </div>
            )}
          </div>
        )}

        {activeModal === 'archive-all-confirm' && (
          <div className="space-y-4">
            <p className="text-[13px] leading-relaxed text-zinc-300">
              Tüm aktif sohbetlerin kenar çubuğundan kaldırılarak{' '}
              <strong className="text-white">Arşivlenmiş sohbetler</strong> bölümüne taşınacak.
              İstediğin zaman tek tek geri yükleyebilirsin.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmArchiveAll();
                  onClose();
                }}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                Tümünü arşivle
              </button>
            </div>
          </div>
        )}

        {activeModal === 'delete-all-confirm' && (
          <div className="space-y-4">
            <p className="text-[13px] leading-relaxed text-zinc-300">
              Tüm sohbet geçmişin ve arşivlenmiş sohbetlerin kalıcı olarak silinecek. Bu işlem geri
              alınamaz.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmDeleteAll();
                  onClose();
                }}
                className="rounded-full border border-rose-500/40 bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Tümünü sil
              </button>
            </div>
          </div>
        )}

        {activeModal === 'delete-ad-data-confirm' && (
          <div className="space-y-4">
            <p className="text-[13px] leading-relaxed text-zinc-300">
              Seninle ilişkili tüm reklam görüntüleme ve etkileşim geçmişi silinecek. Bu işlem
              sohbetlerini silmez veya değiştirmez.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmDeleteAdData();
                  onClose();
                }}
                className="rounded-full border border-rose-500/40 bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Sil
              </button>
            </div>
          </div>
        )}

        {activeModal === 'cookie-prefs' && (
          <div className="space-y-4">
            <p className="text-[12.5px] leading-relaxed text-zinc-300">
              Web siteleri ve uygulamalar, cihazında bilgi saklamak ve bu bilgilere erişmek için
              çerezleri ve diğer tanımlayıcıları kullanır. Bu bilgilerin bir kısmı farklı
              amaçlarla üçüncü taraflarla paylaşılabilir. Tercihlerini yönetmek için aşağıdaki
              aracı kullan. Bunları istediğin zaman değiştirebilirsin.{' '}
              <button
                type="button"
                onClick={onOpenCookiePolicy}
                className="text-zinc-200 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
              >
                Daha fazla bilgi edin
              </button>
            </p>

            <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-[#18181B]">
              <div className="flex items-start justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-white">Kesinlikle gerekli</div>
                  <div className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-400">
                    Bu çerezler sitenin çalışması için gereklidir ve devre dışı bırakılamaz.
                    Güvenlik, kullanıcı kimlik doğrulaması ve müşteri desteği gibi temel işlevleri
                    destekler.
                  </div>
                </div>
                <div className="pt-0.5">
                  <ModalToggle
                    checked={true}
                    disabled={true}
                    label="Kesinlikle gerekli çerezler"
                  />
                </div>
              </div>

              <div className="flex items-start justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-white">Analitik</div>
                  <div className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-400">
                    Bu çerezler, ziyaretçilerin sitemizi nasıl kullandığını anlamamıza yardımcı
                    olur. Trafiği ölçmemizi ve site performansını iyileştirmemizi sağlar.
                  </div>
                </div>
                <div className="pt-0.5">
                  <ModalToggle
                    checked={prefs.cookiesAnalytics}
                    label="Analitik"
                    onChange={() =>
                      onUpdatePrefs({ ...prefs, cookiesAnalytics: !prefs.cookiesAnalytics })
                    }
                  />
                </div>
              </div>

              <div className="flex items-start justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-white">Pazarlama ölçümü</div>
                  <div className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-400">
                    Bu çerezler, pazarlama kampanyalarımızın etkinliğini ölçmemize yardımcı olur.
                  </div>
                </div>
                <div className="pt-0.5">
                  <ModalToggle
                    checked={prefs.marketingMeasurement}
                    label="Pazarlama ölçümü"
                    onChange={() =>
                      onUpdatePrefs({
                        ...prefs,
                        marketingMeasurement: !prefs.marketingMeasurement,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex items-start justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-white">Kişiye özel pazarlama</div>
                  <div className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-400">
                    Bu, Vexa&apos;in üçüncü taraf platformlardaki kendi pazarlama
                    faaliyetlerini kişiselleştirmemize ve ölçmemize yardımcı olur.
                  </div>
                </div>
                <div className="pt-0.5">
                  <ModalToggle
                    checked={prefs.personalizedMarketing}
                    label="Kişiye özel pazarlama"
                    onChange={() =>
                      onUpdatePrefs({
                        ...prefs,
                        personalizedMarketing: !prefs.personalizedMarketing,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
