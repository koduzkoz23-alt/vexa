import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eraser,
  FileText,
  Image as ImageIcon,
  RotateCcw,
  Search,
  Share2,
  X,
} from 'lucide-react';
import type { SelectablePhoto } from './ImageTemplateModal.tsx';
import {
  loadSavedLibraryFiles,
  loadSavedReferencePhotos,
  type SavedLibraryFile,
} from '../lib/mediaStorage.ts';
import type { ChatAttachment, Conversation } from '../types/chat.ts';

interface SketchPadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAttachSketch: (attachment: ChatAttachment) => void;
}

const BRUSH_COLORS = [
  { id: 'white', label: 'Beyaz', hex: '#FFFFFF' },
  { id: 'sky', label: 'Mavi', hex: '#38BDF8' },
  { id: 'blue', label: 'Lacivert', hex: '#3B82F6' },
  { id: 'emerald', label: 'Yeşil', hex: '#34D399' },
  { id: 'amber', label: 'Sarı', hex: '#FBBF24' },
  { id: 'rose', label: 'Kırmızı', hex: '#FB7185' },
];

const BRUSH_WIDTHS = [
  { id: 'thin', label: 'İnce', size: 2.5 },
  { id: 'medium', label: 'Orta', size: 5.5 },
  { id: 'thick', label: 'Kalın', size: 10 },
];

export function SketchPadModal({
  isOpen,
  onClose,
  onAttachSketch,
}: SketchPadModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[0].hex);
  const [brushWidth, setBrushWidth] = useState(BRUSH_WIDTHS[1].size);
  const [hasStrokes, setHasStrokes] = useState(false);

  const resetCanvasSurface = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#111114';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];
    setHasStrokes(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      resetCanvasSurface();
    }, 0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 20) historyRef.current.shift();

    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = brushColor;
    ctx.fill();
    setHasStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !lastPointRef.current) return;

    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyRef.current.length === 0) return;
    const prev = historyRef.current.pop();
    if (prev) {
      ctx.putImageData(prev, 0, 0);
    }
    setHasStrokes(historyRef.current.length > 0);
  };

  const handleAttach = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const commaIdx = dataUrl.indexOf(',');
    const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    const approxBytes = Math.round((base64Data.length * 3) / 4);

    onAttachSketch({
      id: `sketch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `cizim-${new Date().toISOString().slice(11, 16).replace(':', '')}.png`,
      mimeType: 'image/png',
      size: approxBytes,
      kind: 'image',
      base64Data,
      previewUrl: dataUrl,
    });
    onClose();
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
        aria-labelledby="sketch-modal-title"
        className="relative z-10 w-full max-w-[680px] rounded-2xl border border-white/10 bg-[#1B1B1F] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="sketch-modal-title"
              className="font-display text-[17px] font-semibold text-white"
            >
              Görsel çiz ve ekle
            </h2>
            <p className="text-[12.5px] text-zinc-400">
              Vexa&apos;ya göstermek istediğin taslağı veya diyagramı çiz.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Çizim penceresini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#131316] px-3 py-2">
          <div className="flex items-center gap-1.5" role="group" aria-label="Kalem renkleri">
            {BRUSH_COLORS.map((color) => (
              <button
                key={color.id}
                type="button"
                onClick={() => setBrushColor(color.hex)}
                aria-label={`${color.label} renk`}
                aria-pressed={brushColor === color.hex}
                className={`h-6 w-6 rounded-full border transition-transform ${
                  brushColor === color.hex
                    ? 'scale-110 border-white ring-2 ring-blue-500'
                    : 'border-white/25 hover:scale-105'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Kalem kalınlığı">
            {BRUSH_WIDTHS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setBrushWidth(w.size)}
                aria-pressed={brushWidth === w.size}
                className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  brushWidth === w.size
                    ? 'bg-white text-black'
                    : 'text-zinc-300 hover:bg-white/10'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!hasStrokes}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] text-zinc-300 hover:bg-white/10 disabled:opacity-40 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Geri al</span>
            </button>
            <button
              type="button"
              onClick={resetCanvasSurface}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] text-zinc-300 hover:bg-white/10 transition-colors"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Temizle</span>
            </button>
          </div>
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#111114]">
          <canvas
            ref={canvasRef}
            width={640}
            height={340}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block h-[270px] w-full cursor-crosshair touch-none sm:h-[320px]"
          />
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-[13px] font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            İptal
          </button>
          <button
            type="button"
            onClick={handleAttach}
            className="rounded-xl bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
          >
            Çizimi ekle
          </button>
        </div>
      </div>
    </div>
  );
}

interface LibraryPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAttachments: (items: ChatAttachment[]) => void;
}

export function LibraryPickerModal({
  isOpen,
  onClose,
  onSelectAttachments,
}: LibraryPickerModalProps) {
  const [query, setQuery] = useState('');
  const [photos, setPhotos] = useState<SelectablePhoto[]>([]);
  const [files, setFiles] = useState<SavedLibraryFile[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setPhotos(loadSavedReferencePhotos());
    setFiles(loadSavedLibraryFiles());
    setSelectedIds([]);
    setQuery('');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const normalized = query.trim().toLocaleLowerCase('tr-TR');

  const filteredPhotos = useMemo(
    () =>
      normalized
        ? photos.filter((p) => p.name.toLocaleLowerCase('tr-TR').includes(normalized))
        : photos,
    [photos, normalized]
  );

  const filteredFiles = useMemo(
    () =>
      normalized
        ? files.filter((f) => f.name.toLocaleLowerCase('tr-TR').includes(normalized))
        : files,
    [files, normalized]
  );

  if (!isOpen) return null;

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 6)
    );
  };

  const handleConfirm = () => {
    const chosen: ChatAttachment[] = [];
    for (const p of photos) {
      if (selectedIds.includes(`photo:${p.id}`)) {
        chosen.push({
          id: `lib-p-${Date.now()}-${p.id}`,
          name: p.name,
          mimeType: p.mimeType,
          size: p.size,
          kind: 'image',
          base64Data: p.base64Data,
          previewUrl: p.previewUrl,
        });
      }
    }
    for (const f of files) {
      if (selectedIds.includes(`file:${f.id}`)) {
        chosen.push({
          id: `lib-f-${Date.now()}-${f.id}`,
          name: f.name,
          mimeType: f.mimeType,
          size: f.size,
          kind: f.mimeType.startsWith('image/') ? 'image' : 'file',
          base64Data: f.base64Data,
          textContent: f.textContent,
          previewUrl:
            f.mimeType.startsWith('image/') && f.base64Data
              ? `data:${f.mimeType};base64,${f.base64Data}`
              : undefined,
        });
      }
    }
    if (chosen.length > 0) {
      onSelectAttachments(chosen);
    }
    onClose();
  };

  const totalCount = filteredPhotos.length + filteredFiles.length;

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
        aria-labelledby="library-picker-title"
        className="relative z-10 flex max-h-[82vh] w-full max-w-[560px] flex-col rounded-2xl border border-white/10 bg-[#1B1B1F] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="library-picker-title"
              className="font-display text-[17px] font-semibold text-white"
            >
              Kitaplıktan ekle
            </h2>
            <p className="text-[12.5px] text-zinc-400">
              Vexa kitaplığındaki kayıtlı dosya ve görsellerde arama yap.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kitaplık seçicisini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Dosya veya görsel adı ara..."
            autoFocus
            className="w-full rounded-xl border border-white/10 bg-[#131316] py-2 pl-9 pr-3 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-white/25 focus:outline-none"
          />
        </div>

        <div className="mt-4 flex-1 overflow-y-auto space-y-2 pr-1">
          {totalCount === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#141417] px-4 py-8 text-center">
              <p className="text-[13.5px] text-zinc-300">
                Kitaplıkta eşleşen öğe bulunamadı.
              </p>
              <p className="mt-1 text-[12px] text-zinc-500">
                Kenar çubuğundan Kitaplık bölümüne giderek dosya veya referans görsel kaydedebilirsin.
              </p>
            </div>
          ) : (
            <>
              {filteredPhotos.map((photo) => {
                const key = `photo:${photo.id}`;
                const selected = selectedIds.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleId(key)}
                    aria-pressed={selected}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors ${
                      selected
                        ? 'border-blue-500/60 bg-blue-500/10'
                        : 'border-white/[0.08] bg-[#141417] hover:bg-white/[0.05]'
                    }`}
                  >
                    <img
                      src={photo.previewUrl}
                      alt={photo.name}
                      className="h-10 w-10 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-medium text-zinc-100">
                        {photo.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11.5px] text-zinc-400">
                        <ImageIcon className="h-3 w-3" aria-hidden="true" />
                        <span>Görsel</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {Math.max(1, Math.round(photo.size / 1024))} KB
                        </span>
                      </div>
                    </div>
                    {selected && <Check className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}

              {filteredFiles.map((file) => {
                const key = `file:${file.id}`;
                const selected = selectedIds.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleId(key)}
                    aria-pressed={selected}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors ${
                      selected
                        ? 'border-blue-500/60 bg-blue-500/10'
                        : 'border-white/[0.08] bg-[#141417] hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-200">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-medium text-zinc-100">
                        {file.name}
                      </div>
                      <div className="text-[11.5px] text-zinc-400 font-mono tabular-nums">
                        {Math.max(1, Math.round(file.size / 1024))} KB
                      </div>
                    </div>
                    {selected && <Check className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-[13px] font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            Kapat
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={selectedIds.length === 0}
            className="rounded-xl bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 disabled:opacity-40 transition-colors"
          >
            Seçilenleri ekle ({selectedIds.length})
          </button>
        </div>
      </div>
    </div>
  );
}

interface ShareConversationModalProps {
  isOpen: boolean;
  conversation: Pick<Conversation, 'id' | 'title' | 'messages'> | null;
  shareUrl: string;
  onClose: () => void;
}

export function ShareConversationModal({
  isOpen,
  conversation,
  shareUrl,
  onClose,
}: ShareConversationModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !conversation) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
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
        aria-labelledby="share-conv-title"
        className="relative z-10 w-full max-w-[480px] rounded-2xl border border-white/10 bg-[#1B1B1F] p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="share-conv-title"
                className="font-display text-[16px] font-semibold text-white"
              >
                Sohbet bağlantısını paylaş
              </h2>
              <p className="text-[12px] text-zinc-400 truncate max-w-[300px]">
                {conversation.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Paylaşım penceresini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-[13px] text-zinc-300">
          Oluşturulan bağlantı Veri Kontrolleri &gt; Paylaşılan bağlantılar listene kaydedildi. İstediğin zaman iptal edebilirsin.
        </p>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-[#131316] p-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Paylaşım bağlantısı"
            className="min-w-0 flex-1 bg-transparent px-2 text-[12.5px] font-mono text-zinc-200 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bağlantıyı kopyala</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
