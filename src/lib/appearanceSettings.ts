export type ColorMode = 'system' | 'light' | 'dark';
export type AccentPresetId =
  | 'default'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'pink'
  | 'orange'
  | 'purple'
  | 'white'
  | 'custom';
export type ReduceMotionMode = 'system' | 'on' | 'off';
export type DiffMarkersMode = 'color' | 'signs';

export interface ThemePaletteConfig {
  themeId: string;
  accentPreset: AccentPresetId;
  customAccentHex: string;
  backgroundColor: string;
  foregroundColor: string;
}

export interface AppearanceSettings extends ThemePaletteConfig {
  colorMode: ColorMode;
  uiFontSize: number;
  codeFontSize: number;
  reduceMotion: ReduceMotionMode;
  separateLightDark: boolean;
  lightPalette: ThemePaletteConfig;
  darkPalette: ThemePaletteConfig;
  contrast: number;
  diffMarkers: DiffMarkersMode;
}

export interface ThemePresetSpec {
  id: string;
  name: string;
  group: 'primary' | 'codex';
  backgroundColor: string;
  foregroundColor: string;
  accentPreset: AccentPresetId;
  accentHex: string;
}

export interface AccentOptionSpec {
  id: AccentPresetId;
  label: string;
  swatchColor: string;
}

export const APPEARANCE_STORAGE_KEY = 'vexa_appearance_v1';
export const APPEARANCE_UPDATED_EVENT = 'vexa-appearance-updated';

export const PRIMARY_THEME_PRESET: ThemePresetSpec = {
  id: 'vexa',
  name: 'Vexa',
  group: 'primary',
  backgroundColor: '#000000',
  foregroundColor: '#EDEDED',
  accentPreset: 'default',
  accentHex: '#0285FF',
};

export const CODEX_THEME_PRESETS: ThemePresetSpec[] = [
  {
    id: 'codex-dark',
    name: 'Codex Koyu',
    group: 'codex',
    backgroundColor: '#0D1117',
    foregroundColor: '#E6EDF3',
    accentPreset: 'blue',
    accentHex: '#3B82F6',
  },
  {
    id: 'obsidian',
    name: 'Obsidyen',
    group: 'codex',
    backgroundColor: '#0A0A0F',
    foregroundColor: '#ECECF1',
    accentPreset: 'purple',
    accentHex: '#A855F7',
  },
  {
    id: 'dracula',
    name: 'Dracula',
    group: 'codex',
    backgroundColor: '#1E1F29',
    foregroundColor: '#F8F8F2',
    accentPreset: 'pink',
    accentHex: '#EC4899',
  },
  {
    id: 'nord',
    name: 'Nord',
    group: 'codex',
    backgroundColor: '#242933',
    foregroundColor: '#ECEFF4',
    accentPreset: 'blue',
    accentHex: '#3B82F6',
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    group: 'codex',
    backgroundColor: '#16161E',
    foregroundColor: '#C0CAF5',
    accentPreset: 'blue',
    accentHex: '#3B82F6',
  },
  {
    id: 'solarized-dark',
    name: 'Solarized Koyu',
    group: 'codex',
    backgroundColor: '#002B36',
    foregroundColor: '#EEE8D5',
    accentPreset: 'green',
    accentHex: '#22C55E',
  },
  {
    id: 'monokai',
    name: 'Monokai',
    group: 'codex',
    backgroundColor: '#1E1E1A',
    foregroundColor: '#F8F8F2',
    accentPreset: 'orange',
    accentHex: '#F97316',
  },
  {
    id: 'codex-light',
    name: 'Codex Açık',
    group: 'codex',
    backgroundColor: '#FFFFFF',
    foregroundColor: '#1F2328',
    accentPreset: 'blue',
    accentHex: '#3B82F6',
  },
];

export const ALL_THEME_PRESETS: ThemePresetSpec[] = [
  PRIMARY_THEME_PRESET,
  ...CODEX_THEME_PRESETS,
];

export const ACCENT_OPTIONS: AccentOptionSpec[] = [
  { id: 'default', label: 'Varsayılan', swatchColor: '#1D4ED8' },
  { id: 'blue', label: 'Mavi', swatchColor: '#3B82F6' },
  { id: 'green', label: 'Yeşil', swatchColor: '#22C55E' },
  { id: 'yellow', label: 'Sarı', swatchColor: '#EAB308' },
  { id: 'pink', label: 'Pembe', swatchColor: '#EC4899' },
  { id: 'orange', label: 'Turuncu', swatchColor: '#F97316' },
  { id: 'purple', label: 'Mor', swatchColor: '#A855F7' },
  { id: 'white', label: 'Beyaz', swatchColor: '#FFFFFF' },
  { id: 'custom', label: 'Özel', swatchColor: '#38BDF8' },
];

export const DEFAULT_DARK_PALETTE: ThemePaletteConfig = {
  themeId: 'vexa',
  accentPreset: 'default',
  customAccentHex: '#0285FF',
  backgroundColor: '#000000',
  foregroundColor: '#EDEDED',
};

export const DEFAULT_LIGHT_PALETTE: ThemePaletteConfig = {
  themeId: 'codex-light',
  accentPreset: 'default',
  customAccentHex: '#0285FF',
  backgroundColor: '#FFFFFF',
  foregroundColor: '#18181B',
};

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  colorMode: 'dark',
  ...DEFAULT_DARK_PALETTE,
  uiFontSize: 14,
  codeFontSize: 12,
  reduceMotion: 'system',
  separateLightDark: false,
  lightPalette: { ...DEFAULT_LIGHT_PALETTE },
  darkPalette: { ...DEFAULT_DARK_PALETTE },
  contrast: 60,
  diffMarkers: 'color',
};

export function normalizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9A-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

export function clampNumber(raw: unknown, min: number, max: number, fallback: number): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function normalizePalette(
  raw: unknown,
  fallback: ThemePaletteConfig
): ThemePaletteConfig {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const input = raw as Partial<ThemePaletteConfig>;
  const themeId = ALL_THEME_PRESETS.some((t) => t.id === input.themeId)
    ? (input.themeId as string)
    : fallback.themeId;
  const accentPreset = ACCENT_OPTIONS.some((a) => a.id === input.accentPreset)
    ? (input.accentPreset as AccentPresetId)
    : fallback.accentPreset;

  return {
    themeId,
    accentPreset,
    customAccentHex: normalizeHexColor(input.customAccentHex, fallback.customAccentHex),
    backgroundColor: normalizeHexColor(input.backgroundColor, fallback.backgroundColor),
    foregroundColor: normalizeHexColor(input.foregroundColor, fallback.foregroundColor),
  };
}

export function normalizeAppearanceSettings(raw: unknown): AppearanceSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_APPEARANCE_SETTINGS,
      lightPalette: { ...DEFAULT_LIGHT_PALETTE },
      darkPalette: { ...DEFAULT_DARK_PALETTE },
    };
  }

  const input = raw as Partial<AppearanceSettings>;

  const colorMode: ColorMode =
    input.colorMode === 'system' ||
    input.colorMode === 'light' ||
    input.colorMode === 'dark'
      ? input.colorMode
      : DEFAULT_APPEARANCE_SETTINGS.colorMode;

  const reduceMotion: ReduceMotionMode =
    input.reduceMotion === 'system' ||
    input.reduceMotion === 'on' ||
    input.reduceMotion === 'off'
      ? input.reduceMotion
      : DEFAULT_APPEARANCE_SETTINGS.reduceMotion;

  const diffMarkers: DiffMarkersMode =
    input.diffMarkers === 'color' || input.diffMarkers === 'signs'
      ? input.diffMarkers
      : DEFAULT_APPEARANCE_SETTINGS.diffMarkers;

  const mainPalette = normalizePalette(input, DEFAULT_DARK_PALETTE);
  const lightPalette = normalizePalette(input.lightPalette, DEFAULT_LIGHT_PALETTE);
  const darkPalette = normalizePalette(input.darkPalette, DEFAULT_DARK_PALETTE);

  return {
    colorMode,
    ...mainPalette,
    uiFontSize: clampNumber(input.uiFontSize, 11, 20, 14),
    codeFontSize: clampNumber(input.codeFontSize, 10, 20, 12),
    reduceMotion,
    separateLightDark:
      typeof input.separateLightDark === 'boolean' ? input.separateLightDark : false,
    lightPalette,
    darkPalette,
    contrast: clampNumber(input.contrast, 20, 100, 60),
    diffMarkers,
  };
}

export function loadAppearanceSettings(): AppearanceSettings {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return normalizeAppearanceSettings(null);
    return normalizeAppearanceSettings(JSON.parse(raw));
  } catch {
    return normalizeAppearanceSettings(null);
  }
}

export function saveAppearanceSettings(next: AppearanceSettings): void {
  const normalized = normalizeAppearanceSettings(next);
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  applyAppearanceToDocument(normalized);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(APPEARANCE_UPDATED_EVENT, { detail: normalized })
    );
  }
}

export function getThemePresetById(id: string): ThemePresetSpec {
  return ALL_THEME_PRESETS.find((t) => t.id === id) ?? PRIMARY_THEME_PRESET;
}

export function resolveAccentColor(
  accentPreset: AccentPresetId,
  customAccentHex: string
): string {
  if (accentPreset === 'custom') {
    return normalizeHexColor(customAccentHex, '#0285FF');
  }
  if (accentPreset === 'default') return '#0285FF';
  return (
    ACCENT_OPTIONS.find((opt) => opt.id === accentPreset)?.swatchColor ?? '#0285FF'
  );
}

export function resolveEffectiveColorScheme(colorMode: ColorMode): 'light' | 'dark' {
  if (colorMode === 'light') return 'light';
  if (colorMode === 'dark') return 'dark';
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }
  return 'dark';
}

export function getActivePalette(settings: AppearanceSettings): ThemePaletteConfig {
  const scheme = resolveEffectiveColorScheme(settings.colorMode);
  if (settings.separateLightDark) {
    return scheme === 'light' ? settings.lightPalette : settings.darkPalette;
  }
  return {
    themeId: settings.themeId,
    accentPreset: settings.accentPreset,
    customAccentHex: settings.customAccentHex,
    backgroundColor: settings.backgroundColor,
    foregroundColor: settings.foregroundColor,
  };
}

export function applyThemePresetToSettings(
  settings: AppearanceSettings,
  presetId: string
): AppearanceSettings {
  const preset = getThemePresetById(presetId);
  const nextPalette: ThemePaletteConfig = {
    themeId: preset.id,
    accentPreset: preset.accentPreset,
    customAccentHex: preset.accentHex,
    backgroundColor: preset.backgroundColor,
    foregroundColor: preset.foregroundColor,
  };

  if (settings.separateLightDark) {
    const scheme = resolveEffectiveColorScheme(settings.colorMode);
    if (scheme === 'light') {
      return { ...settings, lightPalette: nextPalette };
    }
    return { ...settings, darkPalette: nextPalette };
  }

  return {
    ...settings,
    ...nextPalette,
  };
}

export function updateActivePalette(
  settings: AppearanceSettings,
  patch: Partial<ThemePaletteConfig>
): AppearanceSettings {
  if (settings.separateLightDark) {
    const scheme = resolveEffectiveColorScheme(settings.colorMode);
    if (scheme === 'light') {
      return {
        ...settings,
        lightPalette: { ...settings.lightPalette, ...patch },
      };
    }
    return {
      ...settings,
      darkPalette: { ...settings.darkPalette, ...patch },
    };
  }
  return {
    ...settings,
    ...patch,
  };
}

export function toggleSeparateLightDark(
  settings: AppearanceSettings
): AppearanceSettings {
  const scheme = resolveEffectiveColorScheme(settings.colorMode);
  if (!settings.separateLightDark) {
    const currentRootPalette: ThemePaletteConfig = {
      themeId: settings.themeId,
      accentPreset: settings.accentPreset,
      customAccentHex: settings.customAccentHex,
      backgroundColor: settings.backgroundColor,
      foregroundColor: settings.foregroundColor,
    };
    return {
      ...settings,
      separateLightDark: true,
      lightPalette: scheme === 'light' ? currentRootPalette : settings.lightPalette,
      darkPalette: scheme === 'dark' ? currentRootPalette : settings.darkPalette,
    };
  }

  const activePalette =
    scheme === 'light' ? settings.lightPalette : settings.darkPalette;
  return {
    ...settings,
    ...activePalette,
    separateLightDark: false,
  };
}

export function serializeThemeConfig(settings: AppearanceSettings): string {
  const palette = getActivePalette(settings);
  return JSON.stringify(
    {
      name: getThemePresetById(palette.themeId).name,
      themeId: palette.themeId,
      accentPreset: palette.accentPreset,
      accentHex: resolveAccentColor(palette.accentPreset, palette.customAccentHex),
      backgroundColor: palette.backgroundColor,
      foregroundColor: palette.foregroundColor,
      uiFontSize: settings.uiFontSize,
      codeFontSize: settings.codeFontSize,
      contrast: settings.contrast,
      diffMarkers: settings.diffMarkers,
    },
    null,
    2
  );
}

export function parseImportedThemeJson(
  rawJson: string,
  current: AppearanceSettings
): { ok: true; next: AppearanceSettings } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Geçerli bir JSON tema nesnesi girin.' };
    }

    const bg = normalizeHexColor(parsed.backgroundColor, '');
    const fg = normalizeHexColor(parsed.foregroundColor, '');
    if (!bg || !fg) {
      return {
        ok: false,
        error: 'Tema JSON içinde geçerli #RRGGBB arka plan ve ön plan renkleri bulunmalıdır.',
      };
    }

    const accentPreset = ACCENT_OPTIONS.some((a) => a.id === parsed.accentPreset)
      ? (parsed.accentPreset as AccentPresetId)
      : 'custom';
    const customAccentHex = normalizeHexColor(
      parsed.accentHex ?? parsed.customAccentHex,
      resolveAccentColor(accentPreset, current.customAccentHex)
    );
    const themeId = ALL_THEME_PRESETS.some((t) => t.id === parsed.themeId)
      ? (parsed.themeId as string)
      : current.themeId;

    const patched = updateActivePalette(current, {
      themeId,
      accentPreset,
      customAccentHex,
      backgroundColor: bg,
      foregroundColor: fg,
    });

    return {
      ok: true,
      next: normalizeAppearanceSettings({
        ...patched,
        uiFontSize: parsed.uiFontSize ?? patched.uiFontSize,
        codeFontSize: parsed.codeFontSize ?? patched.codeFontSize,
        contrast: parsed.contrast ?? patched.contrast,
        diffMarkers: parsed.diffMarkers ?? patched.diffMarkers,
      }),
    };
  } catch {
    return { ok: false, error: 'JSON biçimi çözümlenemedi.' };
  }
}

export function applyAppearanceToDocument(settings: AppearanceSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const scheme = resolveEffectiveColorScheme(settings.colorMode);
  const palette = getActivePalette(settings);
  const accentColor = resolveAccentColor(palette.accentPreset, palette.customAccentHex);

  root.dataset.colorScheme = scheme;
  root.dataset.reduceMotion = settings.reduceMotion;
  root.dataset.diffMarkers = settings.diffMarkers;

  root.style.setProperty('--vexa-bg', palette.backgroundColor);
  root.style.setProperty('--vexa-fg', palette.foregroundColor);
  root.style.setProperty('--vexa-accent', accentColor);
  root.style.setProperty('--vexa-ui-font-size', `${settings.uiFontSize}px`);
  root.style.setProperty('--vexa-code-font-size', `${settings.codeFontSize}px`);
  root.style.setProperty('--vexa-contrast', `${settings.contrast}%`);
}
