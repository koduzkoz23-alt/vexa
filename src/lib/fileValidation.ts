export const MAX_UPLOAD_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'gif'] as const;

export const ALLOWED_DOCUMENT_EXTENSIONS = [
  'pdf',
  'txt',
  'md',
  'csv',
  'tsv',
  'json',
  'xml',
  'html',
  'htm',
  'php',
  'sql',
  'lua',
  'ts',
  'js',
  'py',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
] as const;

export const ALLOWED_UPLOAD_EXTENSIONS = [
  ...ALLOWED_IMAGE_EXTENSIONS,
  ...ALLOWED_DOCUMENT_EXTENSIONS,
] as const;

export type AllowedUploadExtension = (typeof ALLOWED_UPLOAD_EXTENSIONS)[number];

const ALLOWED_EXTENSION_SET = new Set<string>(ALLOWED_UPLOAD_EXTENSIONS);
const ALLOWED_IMAGE_EXTENSION_SET = new Set<string>(ALLOWED_IMAGE_EXTENSIONS);

export function extractFileExtension(fileName: string): string {
  const clean = fileName.trim().split('?')[0].split('#')[0];
  const lastDot = clean.lastIndexOf('.');
  if (lastDot < 0 || lastDot === clean.length - 1) return '';
  return clean.slice(lastDot + 1).toLowerCase();
}

export function isAllowedUploadExtension(ext: string): ext is AllowedUploadExtension {
  return ALLOWED_EXTENSION_SET.has(ext.toLowerCase());
}

export interface FileValidationResult {
  ok: boolean;
  extension: string;
  kind: 'image' | 'file';
  error?: string;
}

export function validateUploadFile(
  file: { name: string; size: number; type?: string },
  options?: { imagesOnly?: boolean }
): FileValidationResult {
  const ext = extractFileExtension(file.name || '');

  if (!ext || !isAllowedUploadExtension(ext)) {
    return {
      ok: false,
      extension: ext || 'unknown',
      kind: 'file',
      error: `"${file.name}" reddedildi: .${ext || 'uzantısız'} dosya türü güvenlik nedeniyle desteklenmiyor.`,
    };
  }

  const isImg = ALLOWED_IMAGE_EXTENSION_SET.has(ext) || Boolean(file.type?.startsWith('image/'));
  if (options?.imagesOnly && !ALLOWED_IMAGE_EXTENSION_SET.has(ext)) {
    return {
      ok: false,
      extension: ext,
      kind: 'file',
      error: `"${file.name}" reddedildi: Yalnızca PNG, JPG, WEBP veya GIF görselleri kabul edilir.`,
    };
  }

  if (!Number.isFinite(file.size) || file.size < 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      ok: false,
      extension: ext,
      kind: isImg ? 'image' : 'file',
      error: `"${file.name}" reddedildi: Dosya boyutu 15 MB sınırını aşıyor.`,
    };
  }

  return {
    ok: true,
    extension: ext,
    kind: isImg ? 'image' : 'file',
  };
}
