import type { SelectablePhoto } from '../components/ImageTemplateModal.tsx';
import type { LibraryFileCategory, LibraryItemSource } from './libraryHelpers.ts';

export const STORAGE_REF_PHOTOS_KEY = 'vexa_ref_photos_v1';
export const STORAGE_LIBRARY_FILES_KEY = 'vexa_library_files_v1';
export const STORAGE_LIBRARY_FOLDERS_KEY = 'vexa_library_folders_v1';
export const STORAGE_LIBRARY_FAVORITES_KEY = 'vexa_library_favorites_v1';
export const STORAGE_LIBRARY_TRASH_KEY = 'vexa_library_trash_v1';

export interface SavedLibraryFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  textContent?: string;
  base64Data?: string;
  folderId?: string;
  category?: LibraryFileCategory;
  source?: LibraryItemSource;
  createdAt: number;
}

export interface LibraryFolder {
  id: string;
  name: string;
  createdAt: number;
}

export interface TrashedLibraryItem {
  id: string;
  kind: 'photo' | 'file';
  deletedAt: number;
  photo?: SelectablePhoto;
  file?: SavedLibraryFile;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error ?? new Error('Dosya okunamadı.'));
    reader.readAsDataURL(file);
  });
}

export function loadSavedReferencePhotos(): SelectablePhoto[] {
  try {
    const raw = localStorage.getItem(STORAGE_REF_PHOTOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SelectablePhoto[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReferencePhotos(photos: SelectablePhoto[]): void {
  try {
    localStorage.setItem(STORAGE_REF_PHOTOS_KEY, JSON.stringify(photos.slice(0, 24)));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadSavedLibraryFiles(): SavedLibraryFile[] {
  try {
    const raw = localStorage.getItem(STORAGE_LIBRARY_FILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedLibraryFile[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLibraryFiles(files: SavedLibraryFile[]): void {
  try {
    localStorage.setItem(STORAGE_LIBRARY_FILES_KEY, JSON.stringify(files.slice(0, 30)));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadSavedLibraryFolders(): LibraryFolder[] {
  try {
    const raw = localStorage.getItem(STORAGE_LIBRARY_FOLDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LibraryFolder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLibraryFolders(folders: LibraryFolder[]): void {
  try {
    localStorage.setItem(STORAGE_LIBRARY_FOLDERS_KEY, JSON.stringify(folders));
  } catch {
    // Ignore
  }
}

export function loadSavedFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_LIBRARY_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavoriteIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_LIBRARY_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

export function loadSavedTrashItems(): TrashedLibraryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_LIBRARY_TRASH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TrashedLibraryItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTrashItems(items: TrashedLibraryItem[]): void {
  try {
    localStorage.setItem(STORAGE_LIBRARY_TRASH_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore
  }
}
