export type SidebarTopItemId =
  | 'images'
  | 'library'
  | 'plugins'
  | 'schedules'
  | 'maps';

export interface SidebarVisibilityPrefs {
  showImages: boolean;
  showLibrary: boolean;
  showPlugins: boolean;
  showSchedules: boolean;
  showMaps: boolean;
  showRecents: boolean;
  showProjects: boolean;
  itemOrder: SidebarTopItemId[];
}

export const ALL_SIDEBAR_TOP_ITEMS: SidebarTopItemId[] = [
  'images',
  'library',
  'plugins',
  'schedules',
  'maps',
];

export const DEFAULT_SIDEBAR_ITEM_ORDER: SidebarTopItemId[] = [
  'images',
  'library',
  'plugins',
  'schedules',
  'maps',
];

export const DEFAULT_SIDEBAR_PREFS: SidebarVisibilityPrefs = {
  showImages: true,
  showLibrary: true,
  showPlugins: true,
  showSchedules: false,
  showMaps: false,
  showRecents: true,
  showProjects: true,
  itemOrder: [...DEFAULT_SIDEBAR_ITEM_ORDER],
};

export interface SidebarTopItemMeta {
  id: SidebarTopItemId;
  label: string;
  prefKey: keyof Pick<
    SidebarVisibilityPrefs,
    'showImages' | 'showLibrary' | 'showPlugins' | 'showSchedules' | 'showMaps'
  >;
}

export const SIDEBAR_TOP_ITEM_META: Record<SidebarTopItemId, SidebarTopItemMeta> = {
  schedules: {
    id: 'schedules',
    label: 'Zamanlananlar',
    prefKey: 'showSchedules',
  },
  images: {
    id: 'images',
    label: 'Görseller',
    prefKey: 'showImages',
  },
  library: {
    id: 'library',
    label: 'Kitaplık',
    prefKey: 'showLibrary',
  },
  plugins: {
    id: 'plugins',
    label: 'Eklentiler',
    prefKey: 'showPlugins',
  },
  maps: {
    id: 'maps',
    label: 'Haritalar',
    prefKey: 'showMaps',
  },
};

export function normalizeSidebarOrder(rawOrder: unknown): SidebarTopItemId[] {
  const validSet = new Set<SidebarTopItemId>(ALL_SIDEBAR_TOP_ITEMS);
  const seen = new Set<SidebarTopItemId>();
  const normalized: SidebarTopItemId[] = [];

  if (Array.isArray(rawOrder)) {
    for (const candidate of rawOrder) {
      if (
        typeof candidate === 'string' &&
        validSet.has(candidate as SidebarTopItemId) &&
        !seen.has(candidate as SidebarTopItemId)
      ) {
        const typed = candidate as SidebarTopItemId;
        seen.add(typed);
        normalized.push(typed);
      }
    }
  }

  for (const fallbackId of DEFAULT_SIDEBAR_ITEM_ORDER) {
    if (!seen.has(fallbackId)) {
      seen.add(fallbackId);
      normalized.push(fallbackId);
    }
  }

  return normalized;
}

export function normalizeSidebarPrefs(
  raw: Partial<SidebarVisibilityPrefs> | null | undefined
): SidebarVisibilityPrefs {
  const source = raw ?? {};
  return {
    showImages:
      typeof source.showImages === 'boolean'
        ? source.showImages
        : DEFAULT_SIDEBAR_PREFS.showImages,
    showLibrary:
      typeof source.showLibrary === 'boolean'
        ? source.showLibrary
        : DEFAULT_SIDEBAR_PREFS.showLibrary,
    showPlugins:
      typeof source.showPlugins === 'boolean'
        ? source.showPlugins
        : DEFAULT_SIDEBAR_PREFS.showPlugins,
    showSchedules:
      typeof source.showSchedules === 'boolean'
        ? source.showSchedules
        : DEFAULT_SIDEBAR_PREFS.showSchedules,
    showMaps:
      typeof source.showMaps === 'boolean'
        ? source.showMaps
        : DEFAULT_SIDEBAR_PREFS.showMaps,
    showRecents:
      typeof source.showRecents === 'boolean'
        ? source.showRecents
        : DEFAULT_SIDEBAR_PREFS.showRecents,
    showProjects:
      typeof source.showProjects === 'boolean'
        ? source.showProjects
        : DEFAULT_SIDEBAR_PREFS.showProjects,
    itemOrder: normalizeSidebarOrder(source.itemOrder),
  };
}

export function isSidebarItemPinned(
  prefs: SidebarVisibilityPrefs,
  id: SidebarTopItemId
): boolean {
  const meta = SIDEBAR_TOP_ITEM_META[id];
  return Boolean(prefs[meta.prefKey]);
}

export function getPinnedSidebarItems(
  prefs: SidebarVisibilityPrefs
): SidebarTopItemMeta[] {
  return normalizeSidebarOrder(prefs.itemOrder)
    .filter((id) => isSidebarItemPinned(prefs, id))
    .map((id) => SIDEBAR_TOP_ITEM_META[id]);
}

export function getOverflowSidebarItems(
  prefs: SidebarVisibilityPrefs
): SidebarTopItemMeta[] {
  return normalizeSidebarOrder(prefs.itemOrder)
    .filter((id) => !isSidebarItemPinned(prefs, id))
    .map((id) => SIDEBAR_TOP_ITEM_META[id]);
}

export function toggleSidebarTopItem(
  prefs: SidebarVisibilityPrefs,
  id: SidebarTopItemId
): SidebarVisibilityPrefs {
  const meta = SIDEBAR_TOP_ITEM_META[id];
  return {
    ...prefs,
    [meta.prefKey]: !prefs[meta.prefKey],
  };
}

export function reorderSidebarTopItems(
  order: SidebarTopItemId[],
  fromId: SidebarTopItemId,
  toId: SidebarTopItemId
): SidebarTopItemId[] {
  const normalized = normalizeSidebarOrder(order);
  const fromIndex = normalized.indexOf(fromId);
  const toIndex = normalized.indexOf(toId);
  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return normalized;
  }
  const next = [...normalized];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
