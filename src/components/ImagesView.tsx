import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Image as ImageIcon,
  Menu,
  MessageSquare,
  PanelLeft,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { IMAGE_TEMPLATES, type ImageTemplateItem } from '../data/imageTemplates.ts';
import { validateUploadFile } from '../lib/fileValidation.ts';
import {
  loadSavedReferencePhotos,
  readFileAsDataUrl,
  saveReferencePhotos,
} from '../lib/mediaStorage.ts';
import type { ChatAttachment, Conversation, ThinkingMode } from '../types/chat.ts';
import { ChatComposer } from './ChatComposer.tsx';
import { ImageTemplateModal, type SelectablePhoto } from './ImageTemplateModal.tsx';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';
import { TemplateArtwork } from './TemplateArtwork.tsx';

type GalleryTab = 'popular' | 'templates' | 'mine';

interface ImagesViewProps {
  conversations: Conversation[];
  isStreaming: boolean;
  thinkingMode: ThinkingMode;
  isSidebarCollapsedDesktop: boolean;
  onToggleThinkingMode: () => void;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onOpenUpgrade: () => void;
  onSelectConversation: (id: string) => void;
  onSendPrompt: (text: string, attachments: ChatAttachment[]) => void;
  onStopStreaming: () => void;
  onSyncUploadedPhoto?: (photo: SelectablePhoto) => void;
}

export function ImagesView({
  conversations,
  isStreaming,
  thinkingMode,
  isSidebarCollapsedDesktop,
  onToggleThinkingMode,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onOpenUpgrade,
  onSelectConversation,
  onSendPrompt,
  onStopStreaming,
  onSyncUploadedPhoto,
}: ImagesViewProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('popular');
  const [selectedTemplate, setSelectedTemplate] = useState<ImageTemplateItem | null>(null);
  const [referencePhotos, setReferencePhotos] = useState<SelectablePhoto[]>(loadSavedReferencePhotos);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<
    (SelectablePhoto & { convId?: string; convTitle?: string }) | null
  >(null);

  const refInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveReferencePhotos(referencePhotos);
  }, [referencePhotos]);

  useEffect(() => {
    if (!previewPhoto) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewPhoto(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewPhoto]);

  const userPhotos = useMemo(() => {
    const items: (SelectablePhoto & { convId: string; convTitle: string })[] = [];
    for (const conv of conversations) {
      for (const msg of conv.messages) {
        for (const att of msg.attachments ?? []) {
          if (att.kind === 'image' && att.previewUrl && att.base64Data) {
            items.push({
              id: `${msg.id}-${att.id}`,
              convId: conv.id,
              convTitle: conv.title,
              name: att.name,
              previewUrl: att.previewUrl,
              mimeType: att.mimeType,
              base64Data: att.base64Data,
              size: att.size,
            });
          }
        }
      }
    }
    return items;
  }, [conversations]);

  const displayedTemplates = useMemo(() => {
    if (activeTab === 'templates') {
      return IMAGE_TEMPLATES.filter((t) => t.category === 'template');
    }
    return IMAGE_TEMPLATES;
  }, [activeTab]);

  const allAvailablePhotos = useMemo(
    () => [...referencePhotos, ...userPhotos],
    [referencePhotos, userPhotos]
  );

  const handleAddReferences = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length) return;

    const added: SelectablePhoto[] = [];
    let rejectedMsg: string | null = null;
    for (const file of files.slice(0, 8)) {
      const validation = validateUploadFile(file, { imagesOnly: true });
      if (!validation.ok) {
        rejectedMsg = validation.error ?? `"${file.name}" yüklenemedi.`;
        continue;
      }
      const dataUrl = await readFileAsDataUrl(file);
      const commaIdx = dataUrl.indexOf(',');
      const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
      const photoItem: SelectablePhoto = {
        id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        previewUrl: dataUrl,
        mimeType: file.type || 'image/jpeg',
        base64Data,
        size: file.size,
      };
      added.push(photoItem);
      onSyncUploadedPhoto?.(photoItem);
    }

    setUploadNotice(rejectedMsg);
    if (added.length > 0) {
      setReferencePhotos((prev) => [...added, ...prev].slice(0, 24));
    }
  };

  const removeReferencePhoto = (id: string) => {
    setReferencePhotos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleApplyTemplate = (
    template: ImageTemplateItem,
    aspectRatio: string,
    photo: ChatAttachment | null
  ) => {
    setSelectedTemplate(null);
    const ratioNote = aspectRatio !== 'Otomatik' ? ` (En boy oranı: ${aspectRatio})` : '';
    const text = photo
      ? `"${template.title}" şablonunu eklediğim fotoğrafa göre uygula${ratioNote}. İstek detayı: ${template.prompt}`
      : `"${template.title}" stili için görsel kompozisyon ve yapay zeka üretim tarifi hazırla${ratioNote}. Referans stil: ${template.prompt}`;
    onSendPrompt(text, photo ? [photo] : []);
  };

  return (
    <main className="relative flex min-w-0 flex-1 flex-col h-full bg-black text-zinc-100">
      <input
        ref={refInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleAddReferences}
        className="hidden"
      />

      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Menüyü aç"
            className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {isSidebarCollapsedDesktop && (
            <button
              type="button"
              onClick={onToggleDesktopSidebar}
              aria-label="Kenar çubuğunu göster"
              className="hidden lg:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <PanelLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ProlexLaunchButton variant="header" />
          <KaliLaunchButton variant="header" />
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Yükselt</span>
          </button>
        </div>
      </header>

      {/* Scrollable Gallery Grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 sm:px-8">
        <div className="mx-auto w-full max-w-[1060px]">
          <h1 className="font-display text-[22px] font-semibold tracking-tight text-white">
            Görseller
          </h1>

          {/* Tabs: Popüler | Şablonlar | Görsellerim */}
          <div role="tablist" aria-label="Görsel kategorileri" className="mt-4 flex items-center gap-1.5">
            {(
              [
                { id: 'popular', label: 'Popüler' },
                { id: 'templates', label: 'Şablonlar' },
                { id: 'mine', label: 'Görsellerim' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'bg-[#27272A] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'mine' ? (
            <div className="mt-6">
              {/* Referanslar Header + + Ekle Pill (matches reference screenshot) */}
              <div>
                <h2 className="text-[12.5px] font-medium text-zinc-400">Referanslar</h2>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => refInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0D0D10] px-3.5 py-1.5 text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ekle</span>
                  </button>

                  {referencePhotos.map((refImg) => (
                    <div
                      key={refImg.id}
                      className="group relative h-10 w-10 overflow-hidden rounded-xl border border-white/15 bg-zinc-900"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewPhoto(refImg)}
                        aria-label={`${refImg.name} referans görselini önizle`}
                        className="h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <img
                          src={refImg.previewUrl}
                          alt={refImg.name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeReferencePhoto(refImg.id)}
                        aria-label={`${refImg.name} referansını kaldır`}
                        className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/80 text-zinc-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                      >
                        <X className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
                {uploadNotice && (
                  <p role="alert" className="mt-2 text-xs text-rose-400">
                    {uploadNotice}
                  </p>
                )}
              </div>

              {/* 6-Column Görsellerim Square Grid */}
              {allAvailablePhotos.length === 0 ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-6 py-16 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#141417] text-zinc-400 mb-3">
                    <ImageIcon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-zinc-200">
                    Görsellerim koleksiyonunuz henüz boş
                  </p>
                  <p className="mt-1 max-w-md text-xs text-zinc-400">
                    Yukarıdaki "+ Ekle" düğmesiyle referans fotoğraf ekleyebilir veya aşağıdaki çubuktan sohbete görsel yükleyebilirsiniz.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {allAvailablePhotos.map((item) => {
                    const convItem = item as SelectablePhoto & {
                      convId?: string;
                      convTitle?: string;
                    };
                    return (
                      <div
                        key={item.id}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-white/[0.08] bg-zinc-900"
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewPhoto(convItem)}
                          aria-label={item.name}
                          className="h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          <img
                            src={item.previewUrl}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {displayedTemplates.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedTemplate(item)}
                  className="group relative aspect-square w-full overflow-hidden rounded-2xl bg-zinc-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <TemplateArtwork
                    templateId={item.id}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-3 pb-2.5 pt-10">
                    <span className="block truncate text-[13px] font-medium text-white drop-shadow-sm">
                      {item.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Capsule Prompt Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent px-4 pt-6 pb-4 sm:px-6">
        <div className="pointer-events-auto">
          <ChatComposer
            isStreaming={isStreaming}
            thinkingMode={thinkingMode}
            placeholder="Yeni bir görseli tarif et"
            onToggleThinkingMode={onToggleThinkingMode}
            onSend={(text, attachments) =>
              onSendPrompt(
                text || 'Eklediğim görseli yaratıcı ve bilimsel açıdan inceleyip görsel öneriler sun.',
                attachments
              )
            }
            onStopStreaming={onStopStreaming}
          />
        </div>
      </div>

      {/* Lightbox Preview Modal for Görsellerim items */}
      {previewPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-[2px]"
            onClick={() => setPreviewPhoto(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-photo-title"
            className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1F1F22] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
              <h2
                id="preview-photo-title"
                className="truncate text-sm font-semibold text-white"
              >
                {previewPhoto.name}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Önizlemeyi kapat"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center p-4">
              <img
                src={previewPhoto.previewUrl}
                alt={previewPhoto.name}
                className="max-h-[56vh] w-auto rounded-2xl object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-2 px-5 py-3.5">
              {previewPhoto.convId ? (
                <button
                  type="button"
                  onClick={() => {
                    const targetConv = previewPhoto.convId!;
                    setPreviewPhoto(null);
                    onSelectConversation(targetConv);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sohbete git</span>
                </button>
              ) : (
                <span className="text-xs text-zinc-400">Referans görsel</span>
              )}
              <button
                type="button"
                onClick={() => {
                  const p = previewPhoto;
                  setPreviewPhoto(null);
                  onSendPrompt(`Bu görseli (${p.name}) detaylıca inceleyip bilimsel ve görsel açıdan yorumlar mısın?`, [
                    {
                      id: p.id,
                      name: p.name,
                      mimeType: p.mimeType,
                      size: p.size,
                      kind: 'image',
                      base64Data: p.base64Data,
                      previewUrl: p.previewUrl,
                    },
                  ]);
                }}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Sohbette incele
              </button>
            </div>
          </div>
        </div>
      )}

      <ImageTemplateModal
        template={selectedTemplate}
        availablePhotos={allAvailablePhotos}
        onClose={() => setSelectedTemplate(null)}
        onApplyTemplate={handleApplyTemplate}
      />
    </main>
  );
}
