import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ChevronDown,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  Globe,
  HardDrive,
  Image as ImageIcon,
  LayoutGrid,
  List,
  ListFilter,
  Menu,
  MessageSquare,
  PanelLeft,
  PencilLine,
  Plus,
  Presentation,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  StickyNote,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  classifyFileCategory,
  filterLibraryEntries,
  formatFileSizeTr,
  formatShortDateTr,
  type LibraryFileCategory,
  type LibraryItemSource,
} from '../lib/libraryHelpers.ts';
import { validateUploadFile } from '../lib/fileValidation.ts';
import type { CloudDosyaRecord } from '../lib/firestoreSync.ts';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';
import {
  loadSavedFavoriteIds,
  loadSavedLibraryFiles,
  loadSavedLibraryFolders,
  loadSavedReferencePhotos,
  loadSavedTrashItems,
  readFileAsDataUrl,
  saveFavoriteIds,
  saveLibraryFiles,
  saveLibraryFolders,
  saveReferencePhotos,
  saveTrashItems,
  type LibraryFolder,
  type SavedLibraryFile,
  type TrashedLibraryItem,
} from '../lib/mediaStorage.ts';
import type {
  ChatAttachment,
  Conversation,
  SiteDocSummary,
} from '../types/chat.ts';
import type { SelectablePhoto } from './ImageTemplateModal.tsx';
import {
  CreateOrEditDocModal,
  NewImageChoiceModal,
  StorageModal,
  TrashModal,
  type CreatableDocKind,
} from './LibraryModals.tsx';

type LibraryTab = 'recommended' | 'favorites' | 'folders' | 'images' | 'all';
type LibraryViewMode = 'grid' | 'list';

interface LibraryViewProps {
  conversations: Conversation[];
  isSidebarCollapsedDesktop: boolean;
  cloudDosyalar?: CloudDosyaRecord[];
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onOpenUpgrade: () => void;
  onOpenSettings: () => void;
  onOpenImagesStudio: () => void;
  onAskAboutDoc: (doc: SiteDocSummary) => void;
  onSelectConversation: (id: string) => void;
  onAnalyzeAttachment: (prompt: string, attachment: ChatAttachment) => void;
  onSyncUploadedFile?: (file: {
    id: string;
    kind: 'image' | 'file';
    name: string;
    mimeType: string;
    size: number;
    textContent?: string;
  }) => void;
  onOpenHtmlArtifactFromCloud?: (dosya: CloudDosyaRecord) => void;
  onDeleteCloudDosya?: (dosyaId: string) => void;
}

interface UnifiedLibraryItem {
  id: string;
  name: string;
  category: LibraryFileCategory;
  source: LibraryItemSource;
  dateLabel: string;
  sizeLabel: string;
  sizeBytes: number;
  folderId?: string;
  photo?: SelectablePhoto & { convId?: string };
  file?: SavedLibraryFile & { convId?: string };
  doc?: SiteDocSummary;
}

function FileTypeMiniBadge({
  category,
  source,
  previewUrl,
  name,
}: {
  category: LibraryFileCategory;
  source: LibraryItemSource;
  previewUrl?: string;
  name: string;
}) {
  if (category === 'image' && previewUrl) {
    return (
      <img
        src={previewUrl}
        alt={name}
        className="h-6 w-6 rounded-[5px] object-cover shrink-0 border border-white/10"
      />
    );
  }
  if (category === 'pdf') {
    return (
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] bg-[#E53935]/20 text-[8.5px] font-bold tracking-tight text-[#FF6B6B] border border-[#E53935]/30">
        PDF
      </span>
    );
  }
  if (category === 'sheet') {
    return (
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
        <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }
  if (category === 'slide') {
    return (
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] bg-amber-500/15 text-amber-400 border border-amber-500/25">
        <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }
  if (source === 'site') {
    return (
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] bg-blue-500/15 text-blue-400 border border-blue-500/25">
        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] bg-blue-500/15 text-blue-400 border border-blue-500/25">
      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}

export function LibraryView({
  conversations,
  isSidebarCollapsedDesktop,
  cloudDosyalar = [],
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onOpenUpgrade,
  onOpenSettings,
  onOpenImagesStudio,
  onAskAboutDoc,
  onSelectConversation,
  onAnalyzeAttachment,
  onSyncUploadedFile,
  onOpenHtmlArtifactFromCloud,
  onDeleteCloudDosya,
}: LibraryViewProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('all');
  const [viewMode, setViewMode] = useState<LibraryViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<LibraryFileCategory | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'uploaded' | 'created'>('all');
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const [siteDocs, setSiteDocs] = useState<SiteDocSummary[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  const [referencePhotos, setReferencePhotos] = useState<SelectablePhoto[]>(
    loadSavedReferencePhotos
  );
  const [libraryFiles, setLibraryFiles] = useState<SavedLibraryFile[]>(
    loadSavedLibraryFiles
  );
  const [folders, setFolders] = useState<LibraryFolder[]>(loadSavedLibraryFolders);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(loadSavedFavoriteIds);
  const [trashItems, setTrashItems] = useState<TrashedLibraryItem[]>(loadSavedTrashItems);

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const [isNewMenuOpen, setIsNewMenuOpen] = useState(false);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);

  const [docModalState, setDocModalState] = useState<{
    open: boolean;
    kind: CreatableDocKind;
    file: SavedLibraryFile | null;
  }>({ open: false, kind: 'note', file: null });
  const [isNewImageModalOpen, setIsNewImageModalOpen] = useState(false);
  const [isStorageOpen, setIsStorageOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  const [previewPhoto, setPreviewPhoto] = useState<
    (SelectablePhoto & { convId?: string }) | null
  >(null);

  const newMenuRef = useRef<HTMLDivElement | null>(null);
  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const viewMenuRef = useRef<HTMLDivElement | null>(null);
  const refPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingDocs(true);
    fetch('/api/site/docs')
      .then((res) => (res.ok ? res.json() : { docs: [] }))
      .then((data: { docs?: SiteDocSummary[] }) => {
        if (active && Array.isArray(data.docs)) {
          setSiteDocs(data.docs);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDocs(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveReferencePhotos(referencePhotos);
  }, [referencePhotos]);

  useEffect(() => {
    saveLibraryFiles(libraryFiles);
  }, [libraryFiles]);

  useEffect(() => {
    saveLibraryFolders(folders);
  }, [folders]);

  useEffect(() => {
    saveFavoriteIds(favoriteIds);
  }, [favoriteIds]);

  useEffect(() => {
    saveTrashItems(trashItems);
  }, [trashItems]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (isNewMenuOpen && newMenuRef.current && !newMenuRef.current.contains(target)) {
        setIsNewMenuOpen(false);
      }
      if (isFilterMenuOpen && filterMenuRef.current && !filterMenuRef.current.contains(target)) {
        setIsFilterMenuOpen(false);
      }
      if (isViewMenuOpen && viewMenuRef.current && !viewMenuRef.current.contains(target)) {
        setIsViewMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsNewMenuOpen(false);
        setIsFilterMenuOpen(false);
        setIsViewMenuOpen(false);
        setPreviewPhoto(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isNewMenuOpen, isFilterMenuOpen, isViewMenuOpen]);

  const chatPhotos = useMemo(() => {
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

  const chatFiles = useMemo(() => {
    const items: (SavedLibraryFile & { convId: string; convTitle: string })[] = [];
    for (const conv of conversations) {
      for (const msg of conv.messages) {
        for (const att of msg.attachments ?? []) {
          if (att.kind === 'file') {
            items.push({
              id: `${msg.id}-${att.id}`,
              name: att.name,
              mimeType: att.mimeType,
              size: att.size,
              textContent: att.textContent,
              base64Data: att.base64Data,
              category: classifyFileCategory(att.name, att.mimeType),
              source: 'uploaded',
              createdAt: msg.createdAt,
              convId: conv.id,
              convTitle: conv.title,
            });
          }
        }
      }
    }
    return items;
  }, [conversations]);

  const allPhotos = useMemo(
    () => [...referencePhotos, ...chatPhotos],
    [referencePhotos, chatPhotos]
  );

  const allFiles = useMemo(
    () => [...libraryFiles, ...chatFiles],
    [libraryFiles, chatFiles]
  );

  const unifiedItems = useMemo<UnifiedLibraryItem[]>(() => {
    const items: UnifiedLibraryItem[] = [];

    for (const file of allFiles) {
      const cat = file.category ?? classifyFileCategory(file.name, file.mimeType);
      items.push({
        id: file.id,
        name: file.name,
        category: cat,
        source: file.source ?? 'uploaded',
        dateLabel: formatShortDateTr(file.createdAt),
        sizeLabel: formatFileSizeTr(file.size),
        sizeBytes: file.size,
        folderId: file.folderId,
        file,
      });
    }

    for (const photo of allPhotos) {
      const p = photo as SelectablePhoto & { convId?: string };
      items.push({
        id: photo.id,
        name: photo.name,
        category: 'image',
        source: 'uploaded',
        dateLabel: 'Bugün',
        sizeLabel: formatFileSizeTr(photo.size),
        sizeBytes: photo.size,
        photo: p,
      });
    }

    const docsSource =
      activeTab === 'recommended'
        ? siteDocs.filter((d) => d.kind === 'page' || d.kind === 'home')
        : siteDocs;

    for (const doc of docsSource) {
      items.push({
        id: doc.id,
        name: doc.title,
        category: 'doc',
        source: 'site',
        dateLabel: doc.publishedAt ? formatShortDateTr(doc.publishedAt) : 'Vexa',
        sizeLabel: doc.kind === 'page' ? 'Sayfa' : doc.kind === 'home' ? 'Ana Sayfa' : 'Yazı',
        sizeBytes: 0,
        doc,
      });
    }

    return items;
  }, [allFiles, allPhotos, siteDocs, activeTab]);

  const filteredItems = useMemo(
    () =>
      filterLibraryEntries(unifiedItems, {
        tab: activeTab,
        categoryFilter,
        sourceFilter,
        selectedFolderId,
        favoriteIds,
        query: searchQuery,
      }),
    [unifiedItems, activeTab, categoryFilter, sourceFilter, selectedFolderId, favoriteIds, searchQuery]
  );

  const filteredImagesOnly = useMemo(
    () => filteredItems.filter((item) => item.category === 'image' && item.photo),
    [filteredItems]
  );

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    setIsNewMenuOpen(false);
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
      onSyncUploadedFile?.({
        id: photoItem.id,
        kind: 'image',
        name: photoItem.name,
        mimeType: photoItem.mimeType,
        size: photoItem.size,
      });
    }
    setUploadNotice(rejectedMsg);
    if (added.length > 0) {
      setReferencePhotos((prev) => [...added, ...prev].slice(0, 24));
    }
  };

  const handleUploadAnyFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    setIsNewMenuOpen(false);
    if (!files.length) return;

    const addedPhotos: SelectablePhoto[] = [];
    const addedFiles: SavedLibraryFile[] = [];
    let rejectedMsg: string | null = null;

    for (const file of files.slice(0, 8)) {
      const validation = validateUploadFile(file);
      if (!validation.ok) {
        rejectedMsg = validation.error ?? `"${file.name}" yüklenemedi.`;
        continue;
      }
      const category = classifyFileCategory(file.name, file.type);

      if (validation.kind === 'image' || category === 'image') {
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
        addedPhotos.push(photoItem);
        onSyncUploadedFile?.({
          id: photoItem.id,
          kind: 'image',
          name: photoItem.name,
          mimeType: photoItem.mimeType,
          size: photoItem.size,
        });
      } else if (
        file.type.startsWith('text/') ||
        /\.(txt|md|csv|tsv|json|xml|html|htm|php|sql|lua|ts|js|py)$/i.test(file.name)
      ) {
        const textContent = await file.text();
        const fileItem: SavedLibraryFile = {
          id: `libf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type || 'text/plain',
          size: file.size,
          textContent: textContent.slice(0, 40000),
          folderId: selectedFolderId ?? undefined,
          category,
          source: 'uploaded',
          createdAt: Date.now(),
        };
        addedFiles.push(fileItem);
        onSyncUploadedFile?.({
          id: fileItem.id,
          kind: 'file',
          name: fileItem.name,
          mimeType: fileItem.mimeType,
          size: fileItem.size,
          textContent: fileItem.textContent,
        });
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        const commaIdx = dataUrl.indexOf(',');
        const fileItem: SavedLibraryFile = {
          id: `libf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          base64Data: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl,
          folderId: selectedFolderId ?? undefined,
          category,
          source: 'uploaded',
          createdAt: Date.now(),
        };
        addedFiles.push(fileItem);
        onSyncUploadedFile?.({
          id: fileItem.id,
          kind: 'file',
          name: fileItem.name,
          mimeType: fileItem.mimeType,
          size: fileItem.size,
        });
      }
    }

    setUploadNotice(rejectedMsg);
    if (addedPhotos.length > 0) {
      setReferencePhotos((prev) => [...addedPhotos, ...prev].slice(0, 24));
    }
    if (addedFiles.length > 0) {
      setLibraryFiles((prev) => [...addedFiles, ...prev].slice(0, 30));
    }
  };

  const handleSaveCreatedOrEditedDoc = (payload: {
    id?: string;
    name: string;
    textContent: string;
    category: 'doc' | 'sheet' | 'slide';
    mimeType: string;
  }) => {
    const byteSize = new TextEncoder().encode(payload.textContent).length || 128;
    if (payload.id) {
      setLibraryFiles((prev) =>
        prev.map((item) =>
          item.id === payload.id
            ? {
                ...item,
                name: payload.name,
                textContent: payload.textContent,
                size: byteSize,
                createdAt: Date.now(),
              }
            : item
        )
      );
      return;
    }

    const created: SavedLibraryFile = {
      id: `libf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: payload.name,
      mimeType: payload.mimeType,
      size: byteSize,
      textContent: payload.textContent,
      folderId: selectedFolderId ?? undefined,
      category: payload.category,
      source: 'created',
      createdAt: Date.now(),
    };
    setLibraryFiles((prev) => [created, ...prev].slice(0, 30));
  };

  const movePhotoToTrash = (photo: SelectablePhoto) => {
    setReferencePhotos((prev) => prev.filter((item) => item.id !== photo.id));
    setTrashItems((prev) => [
      { id: photo.id, kind: 'photo', deletedAt: Date.now(), photo },
      ...prev.filter((t) => t.id !== photo.id),
    ]);
  };

  const moveFileToTrash = (file: SavedLibraryFile) => {
    setLibraryFiles((prev) => prev.filter((item) => item.id !== file.id));
    setTrashItems((prev) => [
      { id: file.id, kind: 'file', deletedAt: Date.now(), file },
      ...prev.filter((t) => t.id !== file.id),
    ]);
  };

  const restoreFromTrash = (id: string) => {
    const target = trashItems.find((t) => t.id === id);
    if (!target) return;
    if (target.kind === 'photo' && target.photo) {
      setReferencePhotos((prev) => [target.photo!, ...prev].slice(0, 24));
    } else if (target.kind === 'file' && target.file) {
      setLibraryFiles((prev) => [target.file!, ...prev].slice(0, 30));
    }
    setTrashItems((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const created: LibraryFolder = {
      id: `fld-${Date.now()}`,
      name: trimmed.slice(0, 40),
      createdAt: Date.now(),
    };
    setFolders((prev) => [created, ...prev]);
    setNewFolderName('');
    setIsAddingFolder(false);
    setSelectedFolderId(created.id);
    setActiveTab('folders');
  };

  const handleOpenItem = (item: UnifiedLibraryItem) => {
    if (item.photo) {
      setPreviewPhoto(item.photo);
      return;
    }
    if (item.doc) {
      onAskAboutDoc(item.doc);
      return;
    }
    if (item.file) {
      const f = item.file;
      if (f.textContent !== undefined) {
        const modalKind: CreatableDocKind =
          item.category === 'sheet'
            ? 'sheet'
            : item.category === 'slide'
              ? 'slide'
              : f.name.endsWith('.md')
                ? 'note'
                : 'doc';
        setDocModalState({ open: true, kind: modalKind, file: f });
      } else {
        onAnalyzeAttachment(
          `Kitaplıktaki "${f.name}" dosyasını özetleyip analiz eder misin?`,
          {
            id: f.id,
            name: f.name,
            mimeType: f.mimeType,
            size: f.size,
            kind: 'file',
            textContent: f.textContent,
            base64Data: f.base64Data,
          }
        );
      }
    }
  };

  const photoBytes = allPhotos.reduce((sum, p) => sum + (p.size || 0), 0);
  const fileBytes = allFiles.reduce((sum, f) => sum + (f.size || 0), 0);
  const trashBytes = trashItems.reduce(
    (sum, t) => sum + (t.photo?.size ?? t.file?.size ?? 0),
    0
  );

  const hasActiveFilter = categoryFilter !== 'all' || sourceFilter !== 'all';

  return (
    <main className="relative flex min-w-0 flex-1 flex-col h-full bg-black text-zinc-100">
      <input
        ref={refPhotoInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleAddImages}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.txt,.md,.csv,.tsv,.xlsx,.xls,.doc,.docx,.ppt,.pptx,.json,text/*,application/pdf"
        multiple
        onChange={handleUploadAnyFiles}
        className="hidden"
      />

      {/* Minimal Top Bar */}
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

      {/* Scrollable Library Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-16 sm:px-8">
        <div className="mx-auto w-full max-w-[1100px]">
          {/* Title + Toolbar Row (exact control sequence matching reference screenshots) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-[22px] font-semibold tracking-tight text-white">
              Kitaplık
            </h1>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* 1. Filter Dropdown (Dosya türü + Kaynak) */}
              <div ref={filterMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsFilterMenuOpen((prev) => !prev)}
                  aria-label="Dosya türü ve kaynak filtresi"
                  aria-expanded={isFilterMenuOpen}
                  aria-haspopup="menu"
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isFilterMenuOpen || hasActiveFilter
                      ? 'bg-[#27272A] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <ListFilter className="h-4 w-4" aria-hidden="true" />
                </button>

                {isFilterMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Dosya türü ve kaynak filtresi"
                    className="absolute right-0 top-11 z-40 w-52 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                  >
                    <div className="px-3 py-1.5 text-[11.5px] font-medium text-zinc-400">
                      Dosya türü
                    </div>
                    {(
                      [
                        { id: 'image', label: 'Görseller', Icon: ImageIcon },
                        { id: 'doc', label: 'Belgeler', Icon: FileText },
                        { id: 'sheet', label: 'Elektronik tablolar', Icon: FileSpreadsheet },
                        { id: 'slide', label: 'Sunumlar', Icon: Presentation },
                        { id: 'pdf', label: "PDF'ler", Icon: FileText },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = categoryFilter === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setCategoryFilter((prev) => (prev === id ? 'all' : id));
                            setIsFilterMenuOpen(false);
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                            active
                              ? 'bg-white/12 font-medium text-white'
                              : 'text-zinc-200 hover:bg-white/[0.07]'
                          }`}
                        >
                          <Icon className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      );
                    })}

                    <div className="my-1.5 border-t border-white/[0.08]" role="separator" />

                    <div className="px-3 py-1.5 text-[11.5px] font-medium text-zinc-400">
                      Kaynak
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setSourceFilter((prev) => (prev === 'uploaded' ? 'all' : 'uploaded'));
                        setIsFilterMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                        sourceFilter === 'uploaded'
                          ? 'bg-white/12 font-medium text-white'
                          : 'text-zinc-200 hover:bg-white/[0.07]'
                      }`}
                    >
                      <Upload className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Yüklenenler</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setSourceFilter((prev) => (prev === 'created' ? 'all' : 'created'));
                        setIsFilterMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                        sourceFilter === 'created'
                          ? 'bg-white/12 font-medium text-white'
                          : 'text-zinc-200 hover:bg-white/[0.07]'
                      }`}
                    >
                      <PencilLine className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Oluşturulanlar</span>
                    </button>

                    {hasActiveFilter && (
                      <>
                        <div className="my-1.5 border-t border-white/[0.08]" role="separator" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setCategoryFilter('all');
                            setSourceFilter('all');
                            setIsFilterMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-center rounded-xl px-3 py-1.5 text-xs font-medium text-blue-400 hover:bg-white/[0.07]"
                        >
                          Filtreyi temizle
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Grid / List View Switcher (visible on non-Görseller tabs) */}
              {activeTab !== 'images' && (
                <>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Izgara görünümü"
                    aria-pressed={viewMode === 'grid'}
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      viewMode === 'grid'
                        ? 'bg-[#27272A] text-white'
                        : 'text-zinc-400 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="Liste görünümü"
                    aria-pressed={viewMode === 'list'}
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      viewMode === 'list'
                        ? 'bg-[#27272A] text-white'
                        : 'text-zinc-400 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}

              {/* 3. Search Pill */}
              <div className="relative flex items-center ml-0.5">
                <Search
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Kitaplıkta ara"
                  aria-label="Kitaplıkta ara"
                  className="h-9 w-40 sm:w-52 rounded-full border border-white/15 bg-[#0D0D10] pl-9 pr-3.5 text-[13px] text-zinc-100 placeholder:text-zinc-400 focus:border-white/30 focus:outline-none"
                />
              </div>

              {/* 4. White "Yeni v" Button (matches image_108ddd31.png) */}
              <div ref={newMenuRef} className="relative ml-0.5">
                <button
                  type="button"
                  onClick={() => setIsNewMenuOpen((prev) => !prev)}
                  aria-expanded={isNewMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  <span>Yeni</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {isNewMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Yeni oluştur"
                    className="absolute right-0 top-11 z-40 w-52 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                  >
                    <div className="px-3 py-1.5 text-[11.5px] font-medium text-zinc-400">
                      Yeni oluştur
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewMenuOpen(false);
                        setDocModalState({ open: true, kind: 'note', file: null });
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <StickyNote className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Not</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewMenuOpen(false);
                        setIsNewImageModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <ImageIcon className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Görsel</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewMenuOpen(false);
                        setDocModalState({ open: true, kind: 'doc', file: null });
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <FileText className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Belge</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewMenuOpen(false);
                        setDocModalState({ open: true, kind: 'sheet', file: null });
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <FileSpreadsheet className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Elektronik tablo</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewMenuOpen(false);
                        setDocModalState({ open: true, kind: 'slide', file: null });
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <Presentation className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Sunum</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewMenuOpen(false);
                        setActiveTab('folders');
                        setIsAddingFolder(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <Folder className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Klasör</span>
                    </button>

                    <div className="my-1.5 border-t border-white/[0.08]" role="separator" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <Upload className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Dosya yükle</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 5. Manage & Settings Sliders (matches image_fd2896ab.png) */}
              <div ref={viewMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsViewMenuOpen((prev) => !prev)}
                  aria-label="Kitaplık ayarları ve yönetim"
                  aria-expanded={isViewMenuOpen}
                  aria-haspopup="menu"
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isViewMenuOpen
                      ? 'bg-[#27272A] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                </button>

                {isViewMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Kitaplık ayarları ve yönetim"
                    className="absolute right-0 top-11 z-40 w-48 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsViewMenuOpen(false);
                        onOpenSettings();
                      }}
                      className="flex w-full items-center rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      Ayarlar
                    </button>

                    <div className="my-1.5 border-t border-white/[0.08]" role="separator" />

                    <div className="px-3 py-1.5 text-[11.5px] font-medium text-zinc-400">
                      Yönet
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsViewMenuOpen(false);
                        setIsStorageOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <HardDrive className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Depolama</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsViewMenuOpen(false);
                        setIsTrashOpen(true);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Trash2 className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span>Çöp kutusu</span>
                      </span>
                      {trashItems.length > 0 && (
                        <span className="font-mono tabular-nums text-[11px] text-zinc-400">
                          {trashItems.length}
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabs: Önerilen | Favoriler | Klasörler | Görseller | Tümü */}
          <div
            role="tablist"
            aria-label="Kitaplık kategorileri"
            className="mt-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1"
          >
            {(
              [
                { id: 'recommended', label: 'Önerilen' },
                { id: 'favorites', label: 'Favoriler' },
                { id: 'folders', label: 'Klasörler' },
                { id: 'images', label: 'Görseller' },
                { id: 'all', label: 'Tümü' },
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
                  className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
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

          {uploadNotice && (
            <div
              role="alert"
              className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
            >
              <span>{uploadNotice}</span>
              <button
                type="button"
                onClick={() => setUploadNotice(null)}
                aria-label="Uyarıyı kapat"
                className="rounded p-1 text-rose-300 hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {cloudDosyalar.length > 0 && (
            <section
              aria-label="Bulut Dosyaları ve HTML Artifact Sürümleri"
              className="mt-5 rounded-2xl border border-white/[0.08] bg-[#111115] p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[13px] font-semibold text-white">
                    Bulut Dosyaları ve HTML Artifact Sürümleri
                  </h2>
                  <p className="text-[11.5px] text-zinc-400">
                    Hesabınıza (uid) bağlı doğrulanmış dosyalar ve üretilen HTML sürümleri
                  </p>
                </div>
                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-zinc-300">
                  {cloudDosyalar.length} kayıt
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {cloudDosyalar.slice(0, 12).map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-white/[0.08] bg-[#18181D] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-blue-300">
                          {d.kind === 'artifact_html'
                            ? `HTML v${d.versionNumber ?? 1}`
                            : d.extension}
                        </span>
                        <span className="truncate text-[12.5px] font-medium text-zinc-100">
                          {d.fileName}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-400">
                        <span className="font-mono">{formatFileSizeTr(d.sizeBytes)}</span>
                        {d.versionSummary && (
                          <span className="truncate">· {d.versionSummary}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {d.kind === 'artifact_html' && d.contentPreview && onOpenHtmlArtifactFromCloud && (
                        <button
                          type="button"
                          onClick={() => onOpenHtmlArtifactFromCloud(d)}
                          className="rounded-lg bg-white/10 px-2 py-1 text-[11px] font-medium text-white hover:bg-white/20"
                        >
                          Aç
                        </button>
                      )}
                      {onDeleteCloudDosya && (
                        <button
                          type="button"
                          onClick={() => onDeleteCloudDosya(d.id)}
                          aria-label={`${d.fileName} bulut kaydını sil`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Klasörler Tab Management Strip */}
          {activeTab === 'folders' && (
            <section className="mt-6 space-y-4" aria-label="Klasörler">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFolderId(null)}
                    className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                      selectedFolderId === null
                        ? 'bg-white text-black'
                        : 'border border-white/15 text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    Tüm klasörler ({folders.length})
                  </button>
                  {folders.map((folder) => (
                    <div key={folder.id} className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedFolderId(folder.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                          selectedFolderId === folder.id
                            ? 'bg-white text-black'
                            : 'border border-white/15 text-zinc-200 hover:bg-white/[0.06]'
                        }`}
                      >
                        <Folder className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{folder.name}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFolders((prev) => prev.filter((f) => f.id !== folder.id));
                          if (selectedFolderId === folder.id) setSelectedFolderId(null);
                        }}
                        aria-label={`"${folder.name}" klasörünü sil`}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 hover:bg-white/10 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddingFolder((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.07] transition-colors"
                >
                  <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Klasör oluştur</span>
                </button>
              </div>

              {isAddingFolder && (
                <form onSubmit={handleCreateFolder} className="flex items-center gap-2 max-w-sm">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Klasör adı..."
                    aria-label="Yeni klasör adı"
                    autoFocus
                    className="flex-1 rounded-xl border border-white/15 bg-[#121215] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors"
                  >
                    Kaydet
                  </button>
                </form>
              )}
            </section>
          )}

          {/* Görseller Tab (Referanslar + 6-col Masonry Images) */}
          {activeTab === 'images' ? (
            <>
              <section className="mt-6" aria-label="Referanslar">
                <h2 className="text-[12.5px] font-medium text-zinc-400">Referanslar</h2>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => refPhotoInputRef.current?.click()}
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
                        onClick={() => movePhotoToTrash(refImg)}
                        aria-label={`${refImg.name} referansını kaldır`}
                        className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/80 text-zinc-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                      >
                        <X className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {filteredImagesOnly.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-6 py-16 text-center">
                  <ImageIcon className="mx-auto h-8 w-8 text-zinc-500 mb-3" aria-hidden="true" />
                  <p className="text-sm font-medium text-zinc-200">
                    Kitaplıkta henüz görsel yok
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Yukarıdaki "+ Ekle" düğmesiyle görsel ekleyebilir veya sağ üstteki "Yeni" menüsünü kullanabilirsiniz.
                  </p>
                </div>
              ) : (
                <section className="mt-6" aria-label="Kitaplık görselleri">
                  <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-3 space-y-3">
                    {filteredImagesOnly.map((item) => {
                      const photo = item.photo!;
                      const isFav = favoriteIds.includes(photo.id);
                      return (
                        <div
                          key={photo.id}
                          className="group relative break-inside-avoid overflow-hidden rounded-xl border border-white/10 bg-[#111114]"
                        >
                          <button
                            type="button"
                            onClick={() => setPreviewPhoto(photo)}
                            aria-label={photo.name}
                            className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          >
                            <img
                              src={photo.previewUrl}
                              alt={photo.name}
                              className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(photo.id)}
                            aria-label={
                              isFav
                                ? `${photo.name} favorilerden çıkar`
                                : `${photo.name} favorilere ekle`
                            }
                            className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 transition-opacity ${
                              isFav
                                ? 'text-amber-400 opacity-100'
                                : 'text-zinc-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          ) : viewMode === 'list' ? (
            /* Unified List View (matches image_fd2896ab.png & image_108ddd31.png) */
            <section className="mt-5" aria-label="Kitaplık listesi">
              {loadingDocs && filteredItems.length === 0 ? (
                <p className="py-12 text-center text-sm text-zinc-400">
                  Kitaplık yükleniyor...
                </p>
              ) : filteredItems.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-6 py-14 text-center">
                  <p className="text-sm font-medium text-zinc-200">
                    {activeTab === 'favorites'
                      ? 'Henüz favori öğe eklenmedi'
                      : 'Eşleşen içerik bulunamadı'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {activeTab === 'favorites'
                      ? 'Beğendiğiniz öğelerdeki yıldız simgesine tıklayarak favorilerinize ekleyebilirsiniz.'
                      : 'Filtreleri temizleyebilir veya sağ üstteki "Yeni" menüsünden içerik ekleyebilirsiniz.'}
                  </p>
                </div>
              ) : (
                <div className="w-full overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[12px] font-medium text-zinc-400">
                        <th scope="col" className="py-2.5 pr-4 font-medium">
                          Ad
                        </th>
                        <th scope="col" className="w-36 py-2.5 px-3 font-medium whitespace-nowrap">
                          Değiştirilme tarihi
                        </th>
                        <th
                          scope="col"
                          className="w-28 py-2.5 pl-3 pr-2 text-right font-medium whitespace-nowrap"
                        >
                          Boyut
                        </th>
                        <th scope="col" className="w-20 py-2.5 text-right font-medium">
                          <span className="sr-only">İşlemler</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredItems.map((item) => {
                        const isFav = favoriteIds.includes(item.id);
                        const canTrash =
                          (item.photo && !item.photo.convId) ||
                          (item.file && !(item.file as { convId?: string }).convId);

                        return (
                          <tr
                            key={item.id}
                            className="group hover:bg-white/[0.04] transition-colors"
                          >
                            <td className="py-2.5 pr-4 max-w-[260px] sm:max-w-[460px]">
                              <button
                                type="button"
                                onClick={() => handleOpenItem(item)}
                                className="flex w-full items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
                              >
                                <FileTypeMiniBadge
                                  category={item.category}
                                  source={item.source}
                                  previewUrl={item.photo?.previewUrl}
                                  name={item.name}
                                />
                                <span className="truncate text-[13.5px] font-medium text-zinc-100 group-hover:text-white">
                                  {item.name}
                                </span>
                              </button>
                            </td>

                            <td className="py-2.5 px-3 text-[12.5px] font-mono tabular-nums text-zinc-400 whitespace-nowrap">
                              {item.dateLabel}
                            </td>

                            <td className="py-2.5 pl-3 pr-2 text-right text-[12.5px] font-mono tabular-nums text-zinc-400 whitespace-nowrap">
                              {item.sizeLabel}
                            </td>

                            <td className="py-2.5 pl-2 text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => toggleFavorite(item.id)}
                                  aria-label={
                                    isFav
                                      ? `${item.name} favorilerden çıkar`
                                      : `${item.name} favorilere ekle`
                                  }
                                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                                    isFav
                                      ? 'text-amber-400'
                                      : 'text-zinc-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-zinc-200'
                                  }`}
                                >
                                  <Star
                                    className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                                    aria-hidden="true"
                                  />
                                </button>

                                {item.doc ? (
                                  <a
                                    href={item.doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${item.name} sayfasını aç`}
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white/10 hover:text-white transition-colors"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                  </a>
                                ) : canTrash ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (item.photo) movePhotoToTrash(item.photo);
                                      else if (item.file) moveFileToTrash(item.file);
                                    }}
                                    aria-label={`${item.name} çöp kutusuna taşı`}
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white/10 hover:text-rose-400 transition-colors"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : (
            /* Unified 6-Column Masonry Grid View (matches image_64b5fcd9.png) */
            <section className="mt-6" aria-label="Kitaplık ızgarası">
              {loadingDocs && filteredItems.length === 0 ? (
                <p className="py-12 text-center text-sm text-zinc-400">
                  Kitaplık yükleniyor...
                </p>
              ) : filteredItems.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-6 py-14 text-center">
                  <p className="text-sm font-medium text-zinc-200">
                    Eşleşen içerik bulunamadı
                  </p>
                </div>
              ) : (
                <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-3 space-y-3">
                  {filteredItems.map((item) => {
                    const isFav = favoriteIds.includes(item.id);
                    if (item.category === 'image' && item.photo) {
                      return (
                        <div
                          key={item.id}
                          className="group relative break-inside-avoid overflow-hidden rounded-xl border border-white/10 bg-[#111114]"
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenItem(item)}
                            aria-label={item.name}
                            className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          >
                            <img
                              src={item.photo.previewUrl}
                              alt={item.name}
                              className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            aria-label={
                              isFav
                                ? `${item.name} favorilerden çıkar`
                                : `${item.name} favorilere ekle`
                            }
                            className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 transition-opacity ${
                              isFav
                                ? 'text-amber-400 opacity-100'
                                : 'text-zinc-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      );
                    }

                    // Document / PDF / Sheet / Slide / Site Archive Card (matches image_64b5fcd9.png)
                    return (
                      <div
                        key={item.id}
                        className="group relative break-inside-avoid overflow-hidden rounded-xl border border-white/[0.08] bg-[#161618] hover:border-white/20 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenItem(item)}
                          aria-label={item.name}
                          className="flex w-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          {/* Header Strip inside card */}
                          <div className="flex items-center gap-2 px-3 pt-3 pb-2">
                            <FileTypeMiniBadge
                              category={item.category}
                              source={item.source}
                              name={item.name}
                            />
                            <span className="truncate text-[12px] font-medium text-zinc-200 group-hover:text-white">
                              {item.name}
                            </span>
                          </div>

                          {/* Visual Body Glyph */}
                          <div className="flex h-36 items-center justify-center px-4 pb-4">
                            {item.category === 'pdf' ? (
                              <div className="flex flex-col items-center gap-1.5 text-[#E53935]">
                                <div className="flex h-12 w-10 items-center justify-center rounded-lg border-2 border-[#E53935]/70">
                                  <span className="text-[10px] font-bold">PDF</span>
                                </div>
                              </div>
                            ) : item.category === 'sheet' ? (
                              <FileSpreadsheet
                                className="h-10 w-10 text-emerald-400/80"
                                aria-hidden="true"
                              />
                            ) : item.category === 'slide' ? (
                              <Presentation
                                className="h-10 w-10 text-amber-400/80"
                                aria-hidden="true"
                              />
                            ) : item.source === 'site' ? (
                              <div className="flex flex-col items-center gap-2 text-center">
                                <Globe className="h-8 w-8 text-blue-400/80" aria-hidden="true" />
                                <span className="text-[11px] font-mono text-zinc-500">
                                  {item.sizeLabel}
                                </span>
                              </div>
                            ) : (
                              <FileText
                                className="h-10 w-10 text-blue-400/80"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.id)}
                          aria-label={
                            isFav
                              ? `${item.name} favorilerden çıkar`
                              : `${item.name} favorilere ekle`
                          }
                          className={`absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 transition-opacity ${
                            isFav
                              ? 'text-amber-400 opacity-100'
                              : 'text-zinc-300 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateOrEditDocModal
        isOpen={docModalState.open}
        kind={docModalState.kind}
        editingFile={docModalState.file}
        onClose={() => setDocModalState((prev) => ({ ...prev, open: false }))}
        onSave={handleSaveCreatedOrEditedDoc}
        onAnalyzeInChat={onAnalyzeAttachment}
        onMoveToTrash={moveFileToTrash}
      />

      <NewImageChoiceModal
        isOpen={isNewImageModalOpen}
        onClose={() => setIsNewImageModalOpen(false)}
        onUploadImage={() => refPhotoInputRef.current?.click()}
        onOpenImagesStudio={onOpenImagesStudio}
      />

      <StorageModal
        isOpen={isStorageOpen}
        photoBytes={photoBytes}
        photoCount={allPhotos.length}
        fileBytes={fileBytes}
        fileCount={allFiles.length}
        trashBytes={trashBytes}
        trashCount={trashItems.length}
        onClose={() => setIsStorageOpen(false)}
        onOpenTrash={() => setIsTrashOpen(true)}
        onEmptyTrash={() => setTrashItems([])}
      />

      <TrashModal
        isOpen={isTrashOpen}
        items={trashItems}
        onClose={() => setIsTrashOpen(false)}
        onRestore={restoreFromTrash}
        onDeleteForever={(id) =>
          setTrashItems((prev) => prev.filter((item) => item.id !== id))
        }
        onEmptyTrash={() => setTrashItems([])}
      />

      {/* Photo Preview Lightbox */}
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
            aria-labelledby="library-preview-title"
            className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1F1F22] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
              <h2
                id="library-preview-title"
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
              <div className="flex items-center gap-2">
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
                  <button
                    type="button"
                    onClick={() => {
                      const p = previewPhoto;
                      setPreviewPhoto(null);
                      movePhotoToTrash(p);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 px-3.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Çöp kutusuna taşı</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const p = previewPhoto;
                  setPreviewPhoto(null);
                  onAnalyzeAttachment(
                    `Kitaplıktaki "${p.name}" görselini detaylıca inceleyip açıklar mısın?`,
                    {
                      id: p.id,
                      name: p.name,
                      mimeType: p.mimeType,
                      size: p.size,
                      kind: 'image',
                      base64Data: p.base64Data,
                      previewUrl: p.previewUrl,
                    }
                  );
                }}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Sohbette incele
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
