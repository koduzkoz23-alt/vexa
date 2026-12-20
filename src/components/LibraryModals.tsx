import { useEffect, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HardDrive,
  Image as ImageIcon,
  Presentation,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatFileSizeTr, formatShortDateTr } from '../lib/libraryHelpers.ts';
import type { SavedLibraryFile, TrashedLibraryItem } from '../lib/mediaStorage.ts';
import type { ChatAttachment } from '../types/chat.ts';

export type CreatableDocKind = 'note' | 'doc' | 'sheet' | 'slide';

interface CreateOrEditDocModalProps {
  isOpen: boolean;
  kind: CreatableDocKind;
  editingFile: SavedLibraryFile | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    textContent: string;
    category: 'doc' | 'sheet' | 'slide';
    mimeType: string;
  }) => void;
  onAnalyzeInChat?: (prompt: string, attachment: ChatAttachment) => void;
  onMoveToTrash?: (file: SavedLibraryFile) => void;
}

const KIND_META: Record<
  CreatableDocKind,
  {
    title: string;
    ext: string;
    mimeType: string;
    category: 'doc' | 'sheet' | 'slide';
    defaultTitle: string;
    placeholder: string;
    defaultBody: string;
  }
> = {
  note: {
    title: 'Not',
    ext: '.md',
    mimeType: 'text/markdown',
    category: 'doc',
    defaultTitle: 'Yeni Vexa notu.md',
    placeholder: 'Notlarınızı, gözlemlerinizi veya markdown metninizi yazın...',
    defaultBody: '# Gözlem Notu\n\n- Tarih: \n- Konu: ',
  },
  doc: {
    title: 'Belge',
    ext: '.txt',
    mimeType: 'text/plain',
    category: 'doc',
    defaultTitle: 'Yeni belge.txt',
    placeholder: 'Belge içeriğini yazın...',
    defaultBody: '',
  },
  sheet: {
    title: 'Elektronik tablo',
    ext: '.csv',
    mimeType: 'text/csv',
    category: 'sheet',
    defaultTitle: 'Gozlem_verileri.csv',
    placeholder: 'Sütun1,Sütun2,Sütun3',
    defaultBody: 'Gök Cismi,Mesafe (Işık Yılı),Tür\nProxima Centauri,4.24,Kırmızı Cüce\nAndromeda,2537000,Sarmal Galaksi',
  },
  slide: {
    title: 'Sunum',
    ext: '.pptx.md',
    mimeType: 'application/vnd.ms-powerpoint',
    category: 'slide',
    defaultTitle: 'Evren_Sunumu.pptx',
    placeholder: 'Slayt başlıklarını ve konuşma notlarını yazın...',
    defaultBody: '## Slayt 1: Giriş\nEvrenin büyük ölçekli yapısı\n\n## Slayt 2: Gözlemler\nDerin uzay teleskop bulguları',
  },
};

export function CreateOrEditDocModal({
  isOpen,
  kind,
  editingFile,
  onClose,
  onSave,
  onAnalyzeInChat,
  onMoveToTrash,
}: CreateOrEditDocModalProps) {
  const meta = KIND_META[kind];
  const [name, setName] = useState(editingFile?.name ?? meta.defaultTitle);
  const [content, setContent] = useState(editingFile?.textContent ?? meta.defaultBody);

  useEffect(() => {
    if (!isOpen) return;
    if (editingFile) {
      setName(editingFile.name);
      setContent(editingFile.textContent ?? '');
    } else {
      setName(meta.defaultTitle);
      setContent(meta.defaultBody);
    }
  }, [isOpen, editingFile, meta.defaultTitle, meta.defaultBody]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || meta.defaultTitle;
    const hasExtension = /\.[a-z0-9]{2,5}$/i.test(cleanName);
    const finalName = hasExtension ? cleanName : `${cleanName}${meta.ext}`;
    onSave({
      id: editingFile?.id,
      name: finalName,
      textContent: content,
      category: meta.category,
      mimeType: editingFile?.mimeType ?? meta.mimeType,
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
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="library-doc-modal-title"
        className="relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1B1B1E] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            {kind === 'sheet' ? (
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            ) : kind === 'slide' ? (
              <Presentation className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <FileText className="h-4 w-4 text-blue-400" aria-hidden="true" />
            )}
            <h2
              id="library-doc-modal-title"
              className="text-sm font-semibold text-white"
            >
              {editingFile ? editingFile.name : `Yeni ${meta.title}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label
              htmlFor="library-doc-name-input"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              Dosya adı
            </label>
            <input
              id="library-doc-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="library-doc-body-input"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              İçerik
            </label>
            <textarea
              id="library-doc-body-input"
              rows={10}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={meta.placeholder}
              className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2.5 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] px-5 py-3.5">
          <div className="flex items-center gap-2">
            {editingFile && onMoveToTrash && (
              <button
                type="button"
                onClick={() => {
                  onMoveToTrash(editingFile);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Çöp kutusuna taşı</span>
              </button>
            )}
            {editingFile && onAnalyzeInChat && (
              <button
                type="button"
                onClick={() => {
                  onAnalyzeInChat(
                    `Kitaplıktaki "${name}" içeriğini inceleyip özetler misin?`,
                    {
                      id: editingFile.id,
                      name: editingFile.name,
                      mimeType: editingFile.mimeType,
                      size: editingFile.size,
                      kind: 'file',
                      textContent: content,
                      base64Data: editingFile.base64Data,
                    }
                  );
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                <span>Sohbette incele</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors"
            >
              Kitaplığa kaydet
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

interface NewImageChoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadImage: () => void;
  onOpenImagesStudio: () => void;
}

export function NewImageChoiceModal({
  isOpen,
  onClose,
  onUploadImage,
  onOpenImagesStudio,
}: NewImageChoiceModalProps) {
  if (!isOpen) return null;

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
        aria-labelledby="new-image-choice-title"
        className="relative z-10 w-full max-w-sm rounded-3xl border border-white/10 bg-[#1B1B1E] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="new-image-choice-title" className="text-sm font-semibold text-white">
            Görsel ekle veya oluştur
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onUploadImage();
            }}
            className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#121215] px-4 py-3 text-left hover:bg-white/[0.06] transition-colors"
          >
            <Upload className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[13px] font-medium text-white">Cihazdan görsel yükle</div>
              <div className="text-[11.5px] text-zinc-400">Kitaplığa fotoğraf veya çizim ekleyin</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenImagesStudio();
            }}
            className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#121215] px-4 py-3 text-left hover:bg-white/[0.06] transition-colors"
          >
            <ImageIcon className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[13px] font-medium text-white">Görseller stüdyosunu aç</div>
              <div className="text-[11.5px] text-zinc-400">Stil şablonları ve görsel yönlendirmesi</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

interface StorageModalProps {
  isOpen: boolean;
  photoBytes: number;
  photoCount: number;
  fileBytes: number;
  fileCount: number;
  trashBytes: number;
  trashCount: number;
  onClose: () => void;
  onOpenTrash: () => void;
  onEmptyTrash: () => void;
}

export function StorageModal({
  isOpen,
  photoBytes,
  photoCount,
  fileBytes,
  fileCount,
  trashBytes,
  trashCount,
  onClose,
  onOpenTrash,
  onEmptyTrash,
}: StorageModalProps) {
  if (!isOpen) return null;

  const totalBytes = photoBytes + fileBytes + trashBytes;
  const quotaBytes = 10 * 1024 * 1024; // ~10 MB browser quota target
  const usedPercent = Math.min(100, Math.max(2, Math.round((totalBytes / quotaBytes) * 100)));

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
        aria-labelledby="library-storage-title"
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#1B1B1E] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <HardDrive className="h-4 w-4 text-zinc-300" aria-hidden="true" />
            <h2 id="library-storage-title" className="text-sm font-semibold text-white">
              Depolama
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-zinc-300 font-medium">Yerel Kitaplık Kullanımı</span>
            <span className="font-mono tabular-nums text-zinc-400">
              {formatFileSizeTr(totalBytes)} / 10,0 MB
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${usedPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-4 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-[#121215] text-[13px]">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-zinc-200">Görseller ({photoCount})</span>
            <span className="font-mono tabular-nums text-zinc-400">
              {formatFileSizeTr(photoBytes)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-zinc-200">Belgeler ve Notlar ({fileCount})</span>
            <span className="font-mono tabular-nums text-zinc-400">
              {formatFileSizeTr(fileBytes)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-zinc-200">Çöp kutusu ({trashCount})</span>
            <span className="font-mono tabular-nums text-zinc-400">
              {formatFileSizeTr(trashBytes)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTrash();
            }}
            className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
          >
            Çöp kutusunu aç
          </button>

          {trashCount > 0 && (
            <button
              type="button"
              onClick={onEmptyTrash}
              className="rounded-full border border-rose-500/30 px-3.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
            >
              Çöp kutusunu boşalt
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface TrashModalProps {
  isOpen: boolean;
  items: TrashedLibraryItem[];
  onClose: () => void;
  onRestore: (id: string) => void;
  onDeleteForever: (id: string) => void;
  onEmptyTrash: () => void;
}

export function TrashModal({
  isOpen,
  items,
  onClose,
  onRestore,
  onDeleteForever,
  onEmptyTrash,
}: TrashModalProps) {
  if (!isOpen) return null;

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
        aria-labelledby="library-trash-title"
        className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1B1B1E] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2">
            <Trash2 className="h-4 w-4 text-zinc-300" aria-hidden="true" />
            <h2 id="library-trash-title" className="text-sm font-semibold text-white">
              Çöp kutusu ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <FolderOpen className="mx-auto h-8 w-8 text-zinc-500 mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-zinc-200">Çöp kutusu boş</p>
              <p className="mt-1 text-xs text-zinc-400">
                Kitaplıktan kaldırdığınız görseller ve dosyalar burada görünür.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {items.map((item) => {
                const name = item.photo?.name ?? item.file?.name ?? 'Öğe';
                const size = item.photo?.size ?? item.file?.size ?? 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium text-zinc-100">
                        {name}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-zinc-500">
                        Silindi: {formatShortDateTr(item.deletedAt)} · {formatFileSizeTr(size)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestore(item.id)}
                        aria-label={`${name} geri yükle`}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Geri yükle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteForever(item.id)}
                        aria-label={`${name} kalıcı olarak sil`}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex justify-end border-t border-white/[0.08] px-5 py-3">
            <button
              type="button"
              onClick={onEmptyTrash}
              className="rounded-full border border-rose-500/30 px-4 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
            >
              Tümünü kalıcı olarak sil
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
