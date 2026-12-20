export type ArtifactType = 'html' | 'code' | 'sql' | 'markdown' | 'diagram';

export interface ArtifactVersion {
  id: string;
  versionNumber: number;
  content: string;
  summary: string;
  createdAt: number;
}

export interface ArtifactDoc {
  id: string;
  conversationId: string;
  title: string;
  type: ArtifactType;
  language: string;
  versions: ArtifactVersion[];
  activeVersionId: string;
  createdAt: number;
  updatedAt: number;
}

export const STORAGE_ARTIFACTS_KEY = 'vexa_artifacts_v1';

export function loadSavedArtifacts(): ArtifactDoc[] {
  try {
    const raw = localStorage.getItem(STORAGE_ARTIFACTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ArtifactDoc[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveArtifactsToStorage(artifacts: ArtifactDoc[]): void {
  try {
    localStorage.setItem(STORAGE_ARTIFACTS_KEY, JSON.stringify(artifacts.slice(0, 50)));
  } catch {
    // Ignore storage quota
  }
}

export function detectArtifactTypeFromLanguage(lang: string): ArtifactType {
  const l = (lang || '').trim().toLowerCase();
  if (['html', 'htm', 'xml', 'svg'].includes(l)) return 'html';
  if (['sql', 'mysql', 'postgres', 'sqlite'].includes(l)) return 'sql';
  if (['md', 'markdown'].includes(l)) return 'markdown';
  if (['mermaid', 'plantuml', 'diagram'].includes(l)) return 'diagram';
  return 'code';
}

export function createArtifactFromCodeBlock(
  conversationId: string,
  title: string,
  language: string,
  code: string
): ArtifactDoc {
  const now = Date.now();
  const vId = `v-${now}-1`;
  const type = detectArtifactTypeFromLanguage(language);
  const version: ArtifactVersion = {
    id: vId,
    versionNumber: 1,
    content: code,
    summary: 'İlk sürüm',
    createdAt: now,
  };
  return {
    id: `art-${now}-${Math.random().toString(36).slice(2, 6)}`,
    conversationId,
    title: title || 'Artifact',
    type,
    language: language || 'text',
    versions: [version],
    activeVersionId: vId,
    createdAt: now,
    updatedAt: now,
  };
}

export function appendNewArtifactVersion(
  artifact: ArtifactDoc,
  newContent: string,
  summary: string
): ArtifactDoc {
  const now = Date.now();
  const nextNum = artifact.versions.length + 1;
  const vId = `v-${now}-${nextNum}`;
  const newVersion: ArtifactVersion = {
    id: vId,
    versionNumber: nextNum,
    content: newContent,
    summary: summary || `Sürüm v${nextNum}`,
    createdAt: now,
  };
  return {
    ...artifact,
    versions: [...artifact.versions, newVersion],
    activeVersionId: vId,
    updatedAt: now,
  };
}
