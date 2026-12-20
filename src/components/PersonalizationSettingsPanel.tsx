import { useRef, useState, type ChangeEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { readFileAsDataUrl } from '../lib/mediaStorage.ts';
import {
  BASE_TONE_OPTIONS,
  EMOJI_USAGE_OPTIONS,
  ENTHUSIASM_OPTIONS,
  HEADINGS_AND_LISTS_OPTIONS,
  VISUAL_RESPONSES_OPTIONS,
  WARMTH_OPTIONS,
  type PersonalizationSettings,
} from '../lib/personalization.ts';
import { CustomInstructionsGuideModal } from './CustomInstructionsGuideModal.tsx';
import { CustomInstructionsSubView } from './CustomInstructionsSubView.tsx';
import {
  MemoryGuideModal,
  type MemoryGuideSectionId,
} from './MemoryGuideModal.tsx';
import {
  MemoryManagerModal,
  type MemoryModalMode,
} from './PersonalizationModals.tsx';
import { WebSearchLocationGuideModal } from './WebSearchLocationGuideModal.tsx';
import { RecordHistoryGuideModal } from './RecordHistoryGuideModal.tsx';
import { StyleSelectMenu } from './StyleSelectMenu.tsx';

interface PersonalizationSettingsPanelProps {
  prefs: PersonalizationSettings;
  extraSiteNotes: string;
  onChangePrefs: (next: PersonalizationSettings) => void;
  onSaveExtraSiteNotes: (nextNotes: string) => void;
}

function BlueToggleSwitch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
        checked ? 'bg-[#0285FF]' : 'bg-[#27272A]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[20px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

export function PersonalizationSettingsPanel({
  prefs,
  extraSiteNotes,
  onChangePrefs,
  onSaveExtraSiteNotes,
}: PersonalizationSettingsPanelProps) {
  const [memoryModalMode, setMemoryModalMode] = useState<MemoryModalMode | null>(
    null
  );
  const [isEditingInstructions, setIsEditingInstructions] = useState(false);
  const [isInstructionsGuideOpen, setIsInstructionsGuideOpen] = useState(false);
  const [memoryGuideSection, setMemoryGuideSection] =
    useState<MemoryGuideSectionId | null>(null);
  const [isSearchMemoryGuideOpen, setIsSearchMemoryGuideOpen] = useState(false);
  const [isRecordHistoryGuideOpen, setIsRecordHistoryGuideOpen] = useState(false);
  const [openStyleMenuId, setOpenStyleMenuId] = useState<string | null>(null);
  const [examplePrefill, setExamplePrefill] = useState<{
    responseStyle: string;
    occupation: string;
    aboutUser: string;
  } | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const refPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const fullBodyPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const scrollPaneToTop = () => {
    rootRef.current?.closest('.overflow-y-auto')?.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openInstructionsEditor = () => {
    setIsEditingInstructions(true);
    scrollPaneToTop();
  };

  const closeInstructionsEditor = () => {
    setIsEditingInstructions(false);
    setExamplePrefill(null);
    scrollPaneToTop();
  };

  const handlePhotoUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    slot: 'reference' | 'fullBody'
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Lütfen yalnızca görsel dosyası seçin.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Referans fotoğraf boyutu en fazla 2 MB olabilir.');
      return;
    }

    setPhotoError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (slot === 'reference') {
        onChangePrefs({
          ...prefs,
          referencePhotoDataUrl: dataUrl,
          referencePhotoName: file.name,
        });
      } else {
        onChangePrefs({
          ...prefs,
          fullBodyPhotoDataUrl: dataUrl,
          fullBodyPhotoName: file.name,
        });
      }
    } catch {
      setPhotoError('Fotoğraf yüklenirken bir hata oluştu.');
    }
  };

  const activeFieldSummary = {
    responseStyle: Boolean(prefs.customInstructions.responseStyle.trim()),
    nickname: Boolean(prefs.customInstructions.nickname.trim()),
    occupation: Boolean(prefs.customInstructions.occupation.trim()),
    aboutUser: Boolean(prefs.customInstructions.aboutUser.trim()),
    extraNotes: Boolean(extraSiteNotes.trim()),
  };

  const hasCustomInstructions =
    activeFieldSummary.responseStyle ||
    activeFieldSummary.nickname ||
    activeFieldSummary.occupation ||
    activeFieldSummary.aboutUser ||
    activeFieldSummary.extraNotes;

  if (isEditingInstructions) {
    return (
      <div ref={rootRef}>
        <CustomInstructionsSubView
          initialResponseStyle={prefs.customInstructions.responseStyle}
          initialNickname={prefs.customInstructions.nickname}
          initialOccupation={prefs.customInstructions.occupation}
          initialAboutUser={prefs.customInstructions.aboutUser}
          initialExtraSiteNotes={extraSiteNotes}
          prefillExample={examplePrefill}
          disableEscape={isInstructionsGuideOpen}
          onOpenGuide={() => setIsInstructionsGuideOpen(true)}
          onSave={({
            responseStyle,
            nickname,
            occupation,
            aboutUser,
            extraSiteNotes: nextNotes,
          }) => {
            onChangePrefs({
              ...prefs,
              customInstructions: {
                responseStyle,
                nickname,
                occupation,
                aboutUser,
              },
            });
            onSaveExtraSiteNotes(nextNotes);
            setExamplePrefill(null);
          }}
          onBack={closeInstructionsEditor}
        />

        {isInstructionsGuideOpen && (
          <CustomInstructionsGuideModal
            hasActiveInstructions={hasCustomInstructions}
            activeFieldSummary={activeFieldSummary}
            returnLabel="Özel talimatlara dön"
            onOpenEditor={() => {
              setIsInstructionsGuideOpen(false);
              openInstructionsEditor();
            }}
            onUseExample={(card) => {
              setIsInstructionsGuideOpen(false);
              setExamplePrefill({
                responseStyle: card.responseSnippet,
                occupation: card.role,
                aboutUser: card.aboutSnippet,
              });
              openInstructionsEditor();
            }}
            onClose={() => setIsInstructionsGuideOpen(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="mx-auto w-full max-w-[740px] space-y-9 px-5 py-8 sm:px-10"
    >
      {/* Header */}
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-white">
          Kişiselleştirme
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">
          Asistanın neleri hatırlayacağını ve nasıl yanıt vereceğini seç
        </p>
      </div>

      {/* Section 1: Vexa Belleği */}
      <section aria-labelledby="personalization-memory-heading">
        <div>
          <h2
            id="personalization-memory-heading"
            className="text-[14px] font-semibold text-white"
          >
            Vexa belleği
          </h2>
          <p className="mt-0.5 text-[12.5px] text-zinc-400">
            Vexa&apos;in belleği nasıl yönettiğini yapılandır.{' '}
            <button
              type="button"
              onClick={() => setMemoryGuideSection('genel-bakis')}
              className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
            >
              Daha fazla bilgi edin
            </button>
          </p>
        </div>

        <div className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {/* Belleği etkinleştir */}
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Belleği etkinleştir
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                Vexa&apos;in deneyimini sohbetlerine, dosyalarına ve bağlı
                uygulamalara göre kişiselleştirmesine izin ver.{' '}
                <button
                  type="button"
                  onClick={() => setMemoryGuideSection('bellegi-etkinlestirme')}
                  className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                >
                  Daha fazla bilgi
                </button>
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.memoryEnabled}
              label="Belleği etkinleştir"
              onToggle={() =>
                onChangePrefs({ ...prefs, memoryEnabled: !prefs.memoryEnabled })
              }
            />
          </div>

          {/* Bellek özeti */}
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-medium text-white">
                  Bellek özeti
                </span>
                {prefs.savedMemories.length > 0 && (
                  <span className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[11px] font-mono tabular-nums text-zinc-300">
                    {prefs.savedMemories.length} kayıt
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                Vexa&apos;in senin hakkında öğrendiklerine genel bir bakış
                görüntüle. Her zaman aklında tutmasını istediğin bilgiler için{' '}
                <button
                  type="button"
                  onClick={openInstructionsEditor}
                  className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                >
                  özel talimatları
                </button>{' '}
                kullan. Eski{' '}
                <button
                  type="button"
                  onClick={() => setMemoryModalMode('saved')}
                  className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                >
                  kayıtlı belleklerini
                </button>{' '}
                yönetmeye devam edebilirsin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMemoryModalMode('summary')}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-[#1A1A20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
            >
              Yönet
            </button>
          </div>
        </div>

        <p className="mt-3 text-[12px] leading-relaxed text-zinc-400">
          Vexa, arama sağlayıcılarına gönderilen sorguları kişiselleştirmek için
          Bellek&apos;i kullanabilir.{' '}
          <button
            type="button"
            onClick={() => setIsSearchMemoryGuideOpen(true)}
            className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
          >
            Daha fazla bilgi edin
          </button>
        </p>
      </section>

      {/* Section 2: Referans fotoğraflar */}
      <section aria-labelledby="personalization-photos-heading">
        <h2
          id="personalization-photos-heading"
          className="text-[14px] font-semibold text-white"
        >
          Referans fotoğraflar
        </h2>

        {photoError && (
          <p role="alert" className="mt-2 text-[12px] text-rose-400">
            {photoError}
          </p>
        )}

        <input
          ref={refPhotoInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handlePhotoUpload(e, 'reference')}
          className="hidden"
        />
        <input
          ref={fullBodyPhotoInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handlePhotoUpload(e, 'fullBody')}
          className="hidden"
        />

        <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {/* Referans fotoğraf */}
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="flex min-w-0 items-center gap-3">
              {prefs.referencePhotoDataUrl && (
                <img
                  src={prefs.referencePhotoDataUrl}
                  alt={prefs.referencePhotoName || 'Referans fotoğraf'}
                  className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover"
                />
              )}
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">
                  Referans fotoğraf
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  {prefs.referencePhotoName
                    ? `Yüklü görsel: ${prefs.referencePhotoName}`
                    : 'Kendi görselini oluşturduğunda Vexa bu fotoğrafı referans alır'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {prefs.referencePhotoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChangePrefs({
                      ...prefs,
                      referencePhotoDataUrl: undefined,
                      referencePhotoName: undefined,
                    })
                  }
                  aria-label="Referans fotoğrafı kaldır"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#121215] text-zinc-400 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => refPhotoInputRef.current?.click()}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-[#1A1A20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
              >
                {prefs.referencePhotoDataUrl ? 'Değiştir' : 'Ekle'}
              </button>
            </div>
          </div>

          {/* Tam boy referans fotoğrafı */}
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="flex min-w-0 items-center gap-3">
              {prefs.fullBodyPhotoDataUrl && (
                <img
                  src={prefs.fullBodyPhotoDataUrl}
                  alt={prefs.fullBodyPhotoName || 'Tam boy referans fotoğrafı'}
                  className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover"
                />
              )}
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">
                  Tam boy referans fotoğrafı
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  {prefs.fullBodyPhotoName
                    ? `Yüklü görsel: ${prefs.fullBodyPhotoName}`
                    : 'Kıyafet ve aksesuarların üzerinde nasıl durduğunu göstermek için kullanılır'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {prefs.fullBodyPhotoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChangePrefs({
                      ...prefs,
                      fullBodyPhotoDataUrl: undefined,
                      fullBodyPhotoName: undefined,
                    })
                  }
                  aria-label="Tam boy referans fotoğrafını kaldır"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#121215] text-zinc-400 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => fullBodyPhotoInputRef.current?.click()}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-[#1A1A20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
              >
                {prefs.fullBodyPhotoDataUrl ? 'Değiştir' : 'Ekle'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Yanıt üslubu ve ton seçimleri */}
      <section aria-label="Yanıt üslubu ve biçimi">
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="pref-base-tone" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">
                Temel üslup ve ton
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Yanıtların genel tonunu seç
              </p>
            </label>
            <StyleSelectMenu
              id="pref-base-tone"
              label="Temel üslup ve ton"
              value={prefs.baseTone}
              options={BASE_TONE_OPTIONS}
              isOpen={openStyleMenuId === 'pref-base-tone'}
              onToggleOpen={() =>
                setOpenStyleMenuId((cur) =>
                  cur === 'pref-base-tone' ? null : 'pref-base-tone'
                )
              }
              onClose={() => setOpenStyleMenuId(null)}
              onChange={(baseTone) => onChangePrefs({ ...prefs, baseTone })}
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="pref-warmth" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">Samimiyet</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Yanıtların ne kadar dostane olacağını seç
              </p>
            </label>
            <StyleSelectMenu
              id="pref-warmth"
              label="Samimiyet"
              value={prefs.warmth}
              options={WARMTH_OPTIONS}
              isOpen={openStyleMenuId === 'pref-warmth'}
              onToggleOpen={() =>
                setOpenStyleMenuId((cur) =>
                  cur === 'pref-warmth' ? null : 'pref-warmth'
                )
              }
              onClose={() => setOpenStyleMenuId(null)}
              onChange={(warmth) => onChangePrefs({ ...prefs, warmth })}
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="pref-enthusiasm" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">Coşku</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Yanıtların ne kadar coşkulu olacağını seç
              </p>
            </label>
            <StyleSelectMenu
              id="pref-enthusiasm"
              label="Coşku"
              value={prefs.enthusiasm}
              options={ENTHUSIASM_OPTIONS}
              isOpen={openStyleMenuId === 'pref-enthusiasm'}
              onToggleOpen={() =>
                setOpenStyleMenuId((cur) =>
                  cur === 'pref-enthusiasm' ? null : 'pref-enthusiasm'
                )
              }
              onClose={() => setOpenStyleMenuId(null)}
              onChange={(enthusiasm) => onChangePrefs({ ...prefs, enthusiasm })}
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="pref-emoji" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">Emoji</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Yanıtlarda ne sıklıkla emoji kullanılacağını seç
              </p>
            </label>
            <StyleSelectMenu
              id="pref-emoji"
              label="Emoji"
              value={prefs.emojiUsage}
              options={EMOJI_USAGE_OPTIONS}
              isOpen={openStyleMenuId === 'pref-emoji'}
              onToggleOpen={() =>
                setOpenStyleMenuId((cur) =>
                  cur === 'pref-emoji' ? null : 'pref-emoji'
                )
              }
              onClose={() => setOpenStyleMenuId(null)}
              onChange={(emojiUsage) => onChangePrefs({ ...prefs, emojiUsage })}
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="pref-visual-responses" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">
                Görsel yanıtlar
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Standart yanıtlar ile daha fazla görsel veya etkileşimli içerik sunan
                yanıtlar arasında seçim yap
              </p>
            </label>
            <StyleSelectMenu
              id="pref-visual-responses"
              label="Görsel yanıtlar"
              value={prefs.visualResponses}
              options={VISUAL_RESPONSES_OPTIONS}
              isOpen={openStyleMenuId === 'pref-visual-responses'}
              onToggleOpen={() =>
                setOpenStyleMenuId((cur) =>
                  cur === 'pref-visual-responses' ? null : 'pref-visual-responses'
                )
              }
              onClose={() => setOpenStyleMenuId(null)}
              onChange={(visualResponses) =>
                onChangePrefs({ ...prefs, visualResponses })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="pref-headings-lists" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">
                Başlıklar ve listeler
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Yanıtlarda başlık ve listelerin ne sıklıkla kullanılacağını seç
              </p>
            </label>
            <StyleSelectMenu
              id="pref-headings-lists"
              label="Başlıklar ve listeler"
              value={prefs.headingsAndLists}
              options={HEADINGS_AND_LISTS_OPTIONS}
              isOpen={openStyleMenuId === 'pref-headings-lists'}
              onToggleOpen={() =>
                setOpenStyleMenuId((cur) =>
                  cur === 'pref-headings-lists' ? null : 'pref-headings-lists'
                )
              }
              onClose={() => setOpenStyleMenuId(null)}
              onChange={(headingsAndLists) =>
                onChangePrefs({ ...prefs, headingsAndLists })
              }
            />
          </div>
        </div>
      </section>

      {/* Section 4: Özel talimatlar */}
      <section aria-labelledby="personalization-instructions-heading">
        <h2
          id="personalization-instructions-heading"
          className="text-[14px] font-semibold text-white"
        >
          Özel talimatlar
        </h2>

        <div className="mt-3 border-y border-white/[0.08]">
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-medium text-white">
                  Vexa
                </span>
                {hasCustomInstructions && (
                  <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-300">
                    Etkin
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Tüm sohbetler için Vexa&apos;e ek talimatlar ve bağlam ver.{' '}
                <button
                  type="button"
                  onClick={() => setIsInstructionsGuideOpen(true)}
                  className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                >
                  Daha fazla bilgi
                </button>
              </p>
            </div>
            <button
              type="button"
              onClick={openInstructionsEditor}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-[#1A1A20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
            >
              Düzenle
            </button>
          </div>
        </div>
      </section>

      {/* Section 5: Ek Vexa ayarları */}
      <section aria-labelledby="personalization-extra-heading">
        <h2
          id="personalization-extra-heading"
          className="text-[14px] font-semibold text-white"
        >
          Ek Vexa ayarları
        </h2>

        <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Hızlı yanıtlar
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                Vexa bazen hızlı ve ayrıntılı yanıtlar vermek için genel
                bilgisini kullanabilir. Bu yanıtlar kişiselleştirilmez ve bellek
                özelliğini kullanmaz.
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.quickResponses}
              label="Hızlı yanıtlar"
              onToggle={() =>
                onChangePrefs({ ...prefs, quickResponses: !prefs.quickResponses })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Kişiselleştirilmiş öneriler
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                Vexa&apos;in erişebildiğin sohbetleri, Sayfaları, dosyaları ve
                bağlı uygulamaları kullanarak tüm cihazlarında önerileri
                kişiselleştirmesine izin ver
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.personalizedSuggestions}
              label="Kişiselleştirilmiş öneriler"
              onToggle={() =>
                onChangePrefs({
                  ...prefs,
                  personalizedSuggestions: !prefs.personalizedSuggestions,
                })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Kayıt geçmişini referans al
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                Vexa&apos;in yanıt verirken önceki tüm kayıt dökümlerini ve
                notları referans almasına izin ver.{' '}
                <button
                  type="button"
                  onClick={() => setIsRecordHistoryGuideOpen(true)}
                  className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                >
                  Daha fazla bilgi edin
                </button>
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.referenceRecordings}
              label="Kayıt geçmişini referans al"
              onToggle={() =>
                onChangePrefs({
                  ...prefs,
                  referenceRecordings: !prefs.referenceRecordings,
                })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Web araması
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Vexa&apos;in yanıtlar için web&apos;de otomatik olarak arama
                yapmasına izin ver
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.autoWebSearch}
              label="Web araması"
              onToggle={() =>
                onChangePrefs({ ...prefs, autoWebSearch: !prefs.autoWebSearch })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Vexa Sesli İletişim
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Vexa&apos;de Sesli iletişimi etkinleştir
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.voiceEnabled}
              label="Vexa Sesli İletişim"
              onToggle={() =>
                onChangePrefs({ ...prefs, voiceEnabled: !prefs.voiceEnabled })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Kitaplık araması
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Vexa&apos;in yanıtlar için Kitaplık dosyalarında otomatik
                olarak arama yapmasına izin ver
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.librarySearch}
              label="Kitaplık araması"
              onToggle={() =>
                onChangePrefs({ ...prefs, librarySearch: !prefs.librarySearch })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Bağlayıcı araması
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Vexa&apos;in yanıtlar için bağlı kaynaklarda otomatik olarak
                arama yapmasına izin ver
              </p>
            </div>
            <BlueToggleSwitch
              checked={prefs.connectorSearch}
              label="Bağlayıcı araması"
              onToggle={() =>
                onChangePrefs({
                  ...prefs,
                  connectorSearch: !prefs.connectorSearch,
                })
              }
            />
          </div>
        </div>
      </section>

      {/* Modals */}
      <MemoryManagerModal
        isOpen={memoryModalMode !== null}
        initialMode={memoryModalMode ?? 'saved'}
        prefs={prefs}
        onChangePrefs={onChangePrefs}
        onOpenGuide={() => {
          setMemoryModalMode(null);
          setMemoryGuideSection('kontrol-ve-yonetim');
        }}
        onOpenCustomInstructions={openInstructionsEditor}
        onClose={() => setMemoryModalMode(null)}
      />

      {isInstructionsGuideOpen && (
        <CustomInstructionsGuideModal
          hasActiveInstructions={hasCustomInstructions}
          activeFieldSummary={activeFieldSummary}
          onOpenEditor={() => {
            setIsInstructionsGuideOpen(false);
            openInstructionsEditor();
          }}
          onUseExample={(card) => {
            setIsInstructionsGuideOpen(false);
            setExamplePrefill({
              responseStyle: card.responseSnippet,
              occupation: card.role,
              aboutUser: card.aboutSnippet,
            });
            openInstructionsEditor();
          }}
          onClose={() => setIsInstructionsGuideOpen(false)}
        />
      )}

      {memoryGuideSection && (
        <MemoryGuideModal
          initialSectionId={memoryGuideSection}
          memoryEnabled={prefs.memoryEnabled}
          referenceRecordings={prefs.referenceRecordings}
          savedMemoryCount={prefs.savedMemories.length}
          onToggleMemory={() =>
            onChangePrefs({ ...prefs, memoryEnabled: !prefs.memoryEnabled })
          }
          onToggleReferenceRecordings={() =>
            onChangePrefs({
              ...prefs,
              referenceRecordings: !prefs.referenceRecordings,
            })
          }
          onOpenMemoryManager={() => setMemoryModalMode('saved')}
          onOpenCustomInstructions={openInstructionsEditor}
          onClose={() => setMemoryGuideSection(null)}
        />
      )}

      {isSearchMemoryGuideOpen && (
        <WebSearchLocationGuideModal
          initialSectionId="bellek-ve-arama"
          returnLabel="Kişiselleştirmeye dön"
          memoryEnabled={prefs.memoryEnabled}
          autoWebSearch={prefs.autoWebSearch}
          onToggleMemory={() =>
            onChangePrefs({ ...prefs, memoryEnabled: !prefs.memoryEnabled })
          }
          onToggleAutoWebSearch={() =>
            onChangePrefs({ ...prefs, autoWebSearch: !prefs.autoWebSearch })
          }
          onClose={() => setIsSearchMemoryGuideOpen(false)}
        />
      )}

      {isRecordHistoryGuideOpen && (
        <RecordHistoryGuideModal
          referenceRecordings={prefs.referenceRecordings}
          memoryEnabled={prefs.memoryEnabled}
          hasCustomInstructions={hasCustomInstructions}
          onToggleReferenceRecordings={() =>
            onChangePrefs({
              ...prefs,
              referenceRecordings: !prefs.referenceRecordings,
            })
          }
          onOpenCustomInstructions={() => {
            setIsRecordHistoryGuideOpen(false);
            openInstructionsEditor();
          }}
          onOpenCustomInstructionsGuide={() => {
            setIsRecordHistoryGuideOpen(false);
            setIsInstructionsGuideOpen(true);
          }}
          onClose={() => setIsRecordHistoryGuideOpen(false)}
        />
      )}
    </div>
  );
}
