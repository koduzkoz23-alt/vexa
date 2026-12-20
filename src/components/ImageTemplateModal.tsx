import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import type { ImageTemplateItem } from '../data/imageTemplates.ts';
import type { ChatAttachment } from '../types/chat.ts';
import { TemplateArtwork } from './TemplateArtwork.tsx';

export interface SelectablePhoto {
  id: string;
  name: string;
  previewUrl: string;
  mimeType: string;
  base64Data: string;
  size: number;
}

interface ImageTemplateModalProps {
  template: ImageTemplateItem | null;
  availablePhotos: SelectablePhoto[];
  onClose: () => void;
  onApplyTemplate: (
    template: ImageTemplateItem,
    aspectRatio: string,
    photo: ChatAttachment | null
  ) => void;
}

const ASPECT_RATIOS = ['Otomatik', '1:1', '3:4', '4:3', '9:16', '16:9'];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error ?? new Error('Dosya okunamadı.'));
    reader.readAsDataURL(file);
  });
}

export function ImageTemplateModal({
  template,
  availablePhotos,
  onClose,
  onApplyTemplate,
}: ImageTemplateModalProps) {
  const [isPromptExpanded, setIsPromptExpanded] = useState(true);
  const [aspectRatio, setAspectRatio] = useState('Otomatik');
  const [uploadedPhotos, setUploadedPhotos] = useState<SelectablePhoto[]>([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!template) return;
    setAspectRatio(template.aspectRatioDefault);
    setIsPromptExpanded(true);
    setSelectedPhotoId(null);
  }, [template]);

  useEffect(() => {
    if (!template) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [template, onClose]);

  if (!template) return null;

  const allPhotos = [...uploadedPhotos, ...availablePhotos];
  const selectedPhoto = allPhotos.find((p) => p.id === selectedPhotoId) ?? null;

  const handleUploadChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 15 * 1024 * 1024) return;

    const dataUrl = await readFileAsDataUrl(file);
    const commaIdx = dataUrl.indexOf(',');
    const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    const added: SelectablePhoto = {
      id: `up-${Date.now()}`,
      name: file.name,
      previewUrl: dataUrl,
      mimeType: file.type || 'image/jpeg',
      base64Data,
      size: file.size,
    };
    setUploadedPhotos((prev) => [added, ...prev]);
    setSelectedPhotoId(added.id);
  };

  const scrollCarousel = (dir: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: dir * 130, behavior: 'smooth' });
  };

  const handlePrimaryClick = () => {
    if (!selectedPhoto) {
      fileInputRef.current?.click();
      return;
    }

    const attachment: ChatAttachment = {
      id: selectedPhoto.id,
      name: selectedPhoto.name,
      mimeType: selectedPhoto.mimeType,
      size: selectedPhoto.size,
      kind: 'image',
      base64Data: selectedPhoto.base64Data,
      previewUrl: selectedPhoto.previewUrl,
    };
    onApplyTemplate(template, aspectRatio, attachment);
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
        aria-labelledby="template-modal-title"
        className="relative z-10 grid w-full max-w-[760px] grid-cols-1 md:grid-cols-[1.02fr_1fr] gap-6 rounded-3xl border border-white/10 bg-[#1F1F22] p-5 sm:p-6 shadow-2xl max-h-[88vh] overflow-y-auto"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadChange}
          className="hidden"
        />

        {/* Left Preview Card */}
        <div className="flex items-center justify-center">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-zinc-900 border border-white/10">
            {selectedPhoto ? (
              <img
                src={selectedPhoto.previewUrl}
                alt={selectedPhoto.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <TemplateArtwork templateId={template.id} />
            )}
          </div>
        </div>

        {/* Right Details & Photo Picker */}
        <div className="flex min-w-0 flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2
                id="template-modal-title"
                className="font-display text-[17px] font-semibold text-white leading-snug"
              >
                {template.title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Şablon penceresini kapat"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3">
              <p
                className={`text-[13px] leading-relaxed text-zinc-200 ${
                  isPromptExpanded ? '' : 'line-clamp-4'
                }`}
              >
                {template.prompt}
              </p>
              {template.prompt.length > 140 && (
                <button
                  type="button"
                  onClick={() => setIsPromptExpanded((prev) => !prev)}
                  className="mt-1.5 text-[12px] font-medium text-zinc-300 underline decoration-zinc-500 underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  {isPromptExpanded ? 'Daha az göster' : 'Daha fazla göster'}
                </button>
              )}
            </div>

            {/* Aspect Ratio Selector */}
            <div className="mt-5 flex items-center justify-between gap-3">
              <label htmlFor="template-aspect-ratio" className="text-[13px] font-medium text-zinc-200">
                En boy oranı
              </label>
              <select
                id="template-aspect-ratio"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#2A2A2E] px-2.5 py-1.5 text-[13px] text-zinc-100 focus:border-white/25 focus:outline-none"
              >
                {ASPECT_RATIOS.map((ratio) => (
                  <option key={ratio} value={ratio}>
                    {ratio}
                  </option>
                ))}
              </select>
            </div>

            {/* Photo Picker Carousel */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-zinc-200">
                  Bir fotoğraf seç
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => scrollCarousel(-1)}
                    aria-label="Önceki fotoğraflar"
                    className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel(1)}
                    aria-label="Sonraki fotoğraflar"
                    className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                ref={carouselRef}
                className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1"
              >
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Yeni fotoğraf yükle"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#2A2A2E] text-zinc-300 hover:border-white/30 hover:text-white transition-colors"
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </button>

                {allPhotos.map((photo) => {
                  const isSelected = photo.id === selectedPhotoId;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() =>
                        setSelectedPhotoId((prev) => (prev === photo.id ? null : photo.id))
                      }
                      aria-label={photo.name}
                      aria-pressed={isSelected}
                      className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border transition-all ${
                        isSelected
                          ? 'border-white ring-2 ring-blue-500'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={photo.previewUrl}
                        alt={photo.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onApplyTemplate(template, aspectRatio, null)}
              className="rounded-full px-3.5 py-2 text-[12.5px] font-medium text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors"
            >
              Sadece tarifi kullan
            </button>

            <button
              type="button"
              onClick={handlePrimaryClick}
              className="rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
            >
              {selectedPhoto ? 'Oluştur' : 'Fotoğraf yükle'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
