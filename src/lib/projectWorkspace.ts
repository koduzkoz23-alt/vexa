export interface ProjectTaskItem {
  id: string;
  projectId: string;
  title: string;
  completed: boolean;
  createdAt: number;
}

export interface ProjectWorkspaceMeta {
  id: string;
  name: string;
  customInstructions?: string;
  files?: Array<{ id: string; name: string; content?: string }>;
  tasks?: ProjectTaskItem[];
  createdAt: number;
}

export const STORAGE_PROJECT_METAS_KEY = 'vexa_project_metas_v1';
export const STORAGE_SCRATCHPAD_KEY = 'vexa_scratchpad_v1';

export function loadProjectMetas(): Record<string, ProjectWorkspaceMeta> {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECT_METAS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ProjectWorkspaceMeta>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveProjectMetas(metas: Record<string, ProjectWorkspaceMeta>): void {
  try {
    localStorage.setItem(STORAGE_PROJECT_METAS_KEY, JSON.stringify(metas));
  } catch {
    // Ignore
  }
}

export function loadScratchpadContent(): string {
  try {
    return localStorage.getItem(STORAGE_SCRATCHPAD_KEY) || '';
  } catch {
    return '';
  }
}

export function saveScratchpadContent(text: string): void {
  try {
    localStorage.setItem(STORAGE_SCRATCHPAD_KEY, text.slice(0, 40000));
  } catch {
    // Ignore
  }
}
