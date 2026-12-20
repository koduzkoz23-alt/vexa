export type MascotArchetype =
  | 'kozmos'
  | 'dewey'
  | 'fireball'
  | 'hoots'
  | 'rocky'
  | 'seedy'
  | 'stacky'
  | 'bsod'
  | 'null-signal';

export type MascotAccessory =
  | 'none'
  | 'antenna'
  | 'halo'
  | 'visor'
  | 'glasses'
  | 'sprout'
  | 'spark';

export type MascotExpression = 'happy' | 'curious' | 'focused' | 'cool';

export interface MascotPalette {
  primary: string;
  secondary: string;
  eyeColor: string;
}

export interface MascotOption {
  id: string;
  name: string;
  tagline: string;
  archetype: MascotArchetype;
  accentColor: string;
  palette?: MascotPalette;
  accessory?: MascotAccessory;
  expression?: MascotExpression;
  greeting?: string;
  isCustom?: boolean;
}

export interface MascotsState {
  selectedMascotId: string;
  customMascots: MascotOption[];
}

export const MASCOTS_STORAGE_KEY = 'vexa_mascots_v1';
export const MASCOTS_UPDATED_EVENT = 'vexa-mascots-updated';

export const BUILTIN_MASCOTS: MascotOption[] = [
  {
    id: 'kozmos',
    name: 'Kozmos',
    tagline: 'Özgün Vexa çalışma arkadaşı.',
    archetype: 'kozmos',
    accentColor: '#3B82F6',
  },
  {
    id: 'dewey',
    name: 'Dewey',
    tagline: 'Odaklı çalışma günleri için sakin bir yol arkadaşı.',
    archetype: 'dewey',
    accentColor: '#38BDF8',
  },
  {
    id: 'fireball',
    name: 'Fireball',
    tagline: 'Hızlı iterasyonlar için yüksek enerji.',
    archetype: 'fireball',
    accentColor: '#FB923C',
  },
  {
    id: 'hoots',
    name: 'Hoots',
    tagline: 'Göz açıp kapayıncaya kadar özenli işler için keskin gözlü baykuş.',
    archetype: 'hoots',
    accentColor: '#F59E0B',
  },
  {
    id: 'rocky',
    name: 'Rocky',
    tagline: 'Gelen kutun kontrolden çıktığında yaslanabileceğin sağlam bir kaya.',
    archetype: 'rocky',
    accentColor: '#A8A29E',
  },
  {
    id: 'seedy',
    name: 'Seedy',
    tagline: 'Yeni fikirler için küçük yeşil filizler.',
    archetype: 'seedy',
    accentColor: '#4ADE80',
  },
  {
    id: 'stacky',
    name: 'Stacky',
    tagline: 'Derin çalışma için dengeli bir yığın.',
    archetype: 'stacky',
    accentColor: '#A78BFA',
  },
  {
    id: 'bsod',
    name: 'BSOD',
    tagline: 'Minik bir mavi ekran cini.',
    archetype: 'bsod',
    accentColor: '#2563EB',
  },
  {
    id: 'null-signal',
    name: 'Null Signal',
    tagline: 'Boşluktan gelen sessiz sinyal.',
    archetype: 'null-signal',
    accentColor: '#EF4444',
  },
];

export const CUSTOM_MASCOT_PRESETS: Array<{
  archetype: MascotArchetype;
  label: string;
  accentColor: string;
}> = [
  { archetype: 'kozmos', label: 'Vexa Bot', accentColor: '#3B82F6' },
  { archetype: 'dewey', label: 'Sakin Damla', accentColor: '#38BDF8' },
  { archetype: 'fireball', label: 'Kıvılcım', accentColor: '#FB923C' },
  { archetype: 'hoots', label: 'Bilge Baykuş', accentColor: '#F59E0B' },
  { archetype: 'seedy', label: 'Yeşil Filiz', accentColor: '#4ADE80' },
  { archetype: 'stacky', label: 'Katmanlı Küp', accentColor: '#A78BFA' },
  { archetype: 'rocky', label: 'Sağlam Kaya', accentColor: '#A8A29E' },
  { archetype: 'bsod', label: 'Retro Ekran', accentColor: '#2563EB' },
  { archetype: 'null-signal', label: 'Sessiz Sinyal', accentColor: '#EF4444' },
];

export const MASCOT_ACCESSORY_OPTIONS: Array<{
  id: MascotAccessory;
  label: string;
}> = [
  { id: 'none', label: 'Yok' },
  { id: 'antenna', label: 'Anten' },
  { id: 'halo', label: 'Yörünge' },
  { id: 'visor', label: 'Vizör' },
  { id: 'glasses', label: 'Gözlük' },
  { id: 'sprout', label: 'Filiz' },
  { id: 'spark', label: 'Yıldız' },
];

export const MASCOT_EXPRESSION_OPTIONS: Array<{
  id: MascotExpression;
  label: string;
}> = [
  { id: 'happy', label: 'Neşeli' },
  { id: 'curious', label: 'Meraklı' },
  { id: 'focused', label: 'Odaklı' },
  { id: 'cool', label: 'Havalı' },
];

export const MASCOT_COLOR_PALETTES: Array<{
  id: string;
  label: string;
  palette: MascotPalette;
}> = [
  {
    id: 'cosmic-blue',
    label: 'Vexa Mavi',
    palette: { primary: '#3B82F6', secondary: '#1E3A8A', eyeColor: '#93C5FD' },
  },
  {
    id: 'nebula-violet',
    label: 'Bulutsu Mor',
    palette: { primary: '#8B5CF6', secondary: '#4C1D95', eyeColor: '#DDD6FE' },
  },
  {
    id: 'solar-amber',
    label: 'Güneş Kehribarı',
    palette: { primary: '#F59E0B', secondary: '#B45309', eyeColor: '#FEF3C7' },
  },
  {
    id: 'aurora-mint',
    label: 'Kutup Yeşili',
    palette: { primary: '#10B981', secondary: '#065F46', eyeColor: '#A7F3D0' },
  },
  {
    id: 'crimson-nova',
    label: 'Kızıl Nova',
    palette: { primary: '#F43F5E', secondary: '#9F1239', eyeColor: '#FFE4E6' },
  },
  {
    id: 'cyan-pulse',
    label: 'Kuantum Turkuaz',
    palette: { primary: '#06B6D4', secondary: '#155E75', eyeColor: '#CFFAFE' },
  },
];

export const MASCOT_STUDIO_IDEAS: Array<{
  label: string;
  prompt: string;
}> = [
  {
    label: 'Astrofizik Rehberi',
    prompt:
      'Kara delikler ve derin uzay araştırmalarında bana eşlik eden meraklı, yörünge halkalı mor akıllı yapay zekâ botu',
  },
  {
    label: 'Kodlama Ortağı',
    prompt:
      'Hızlı kod yazarken odaklanmama yardımcı olan vizörlü ve enerjik turkuaz ekran yol arkadaşı',
  },
  {
    label: 'Gece Araştırmacısı',
    prompt:
      'Uzun makale ve PDF okumalarında bana sabırla eşlik eden gözlüklü bilge kehribar baykuş',
  },
];

const VALID_ARCHETYPES = new Set<MascotArchetype>([
  'kozmos',
  'dewey',
  'fireball',
  'hoots',
  'rocky',
  'seedy',
  'stacky',
  'bsod',
  'null-signal',
]);

const VALID_ACCESSORIES = new Set<MascotAccessory>([
  'none',
  'antenna',
  'halo',
  'visor',
  'glasses',
  'sprout',
  'spark',
]);

const VALID_EXPRESSIONS = new Set<MascotExpression>([
  'happy',
  'curious',
  'focused',
  'cool',
]);

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return /^#[0-9A-Fa-f]{6}$/.test(trimmed) ? trimmed : fallback;
}

export interface GeneratedMascotDesign {
  name: string;
  tagline: string;
  greeting: string;
  archetype: MascotArchetype;
  accessory: MascotAccessory;
  expression: MascotExpression;
  palette: MascotPalette;
}

export function normalizeGeneratedMascotDesign(
  raw: Record<string, unknown>,
  fallbackPrompt = ''
): GeneratedMascotDesign {
  const suggested = suggestMascotArchetypeFromPrompt(fallbackPrompt);
  const archetype =
    typeof raw.archetype === 'string' &&
    VALID_ARCHETYPES.has(raw.archetype as MascotArchetype)
      ? (raw.archetype as MascotArchetype)
      : suggested.archetype;

  const accessory =
    typeof raw.accessory === 'string' &&
    VALID_ACCESSORIES.has(raw.accessory as MascotAccessory)
      ? (raw.accessory as MascotAccessory)
      : 'halo';

  const expression =
    typeof raw.expression === 'string' &&
    VALID_EXPRESSIONS.has(raw.expression as MascotExpression)
      ? (raw.expression as MascotExpression)
      : 'curious';

  const primary = sanitizeHexColor(raw.primaryColor, suggested.accentColor);
  const secondary = sanitizeHexColor(raw.secondaryColor, '#1E293B');
  const eyeColor = sanitizeHexColor(raw.eyeColor, '#F8FAFC');

  const name =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim().slice(0, 36)
      : 'Vexa Yol Arkadaşı';

  const tagline =
    typeof raw.tagline === 'string' && raw.tagline.trim()
      ? raw.tagline.trim().slice(0, 120)
      : 'Araştırmalarında yanında olan özel yol arkadaşın.';

  const greeting =
    typeof raw.greeting === 'string' && raw.greeting.trim()
      ? raw.greeting.trim().slice(0, 140)
      : 'Birlikte keşfetmeye hazır mısın?';

  return {
    name,
    tagline,
    greeting,
    archetype,
    accessory,
    expression,
    palette: { primary, secondary, eyeColor },
  };
}

export function createDefaultMascotsState(): MascotsState {
  return {
    selectedMascotId: 'none',
    customMascots: [],
  };
}

export function loadMascotsState(): MascotsState {
  const defaults = createDefaultMascotsState();
  try {
    const raw = localStorage.getItem(MASCOTS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<MascotsState>;
    const customMascots = Array.isArray(parsed.customMascots)
      ? parsed.customMascots.filter(
          (item): item is MascotOption =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.tagline === 'string' &&
            typeof item.archetype === 'string'
        )
      : [];
    const selectedMascotId =
      typeof parsed.selectedMascotId === 'string' &&
      (parsed.selectedMascotId === 'none' ||
        BUILTIN_MASCOTS.some((m) => m.id === parsed.selectedMascotId) ||
        customMascots.some((m) => m.id === parsed.selectedMascotId))
        ? parsed.selectedMascotId
        : 'none';
    return {
      selectedMascotId,
      customMascots,
    };
  } catch {
    return defaults;
  }
}

export function saveMascotsState(state: MascotsState): void {
  try {
    localStorage.setItem(MASCOTS_STORAGE_KEY, JSON.stringify(state));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(MASCOTS_UPDATED_EVENT));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function suggestMascotArchetypeFromPrompt(
  prompt: string
): { archetype: MascotArchetype; accentColor: string } {
  const q = prompt.toLocaleLowerCase('tr-TR');
  if (/(ateş|alev|hız|enerji|roket|kıvılcım)/.test(q)) {
    return { archetype: 'fireball', accentColor: '#FB923C' };
  }
  if (/(baykuş|gece|bilge|kitap|araştır|okuma)/.test(q)) {
    return { archetype: 'hoots', accentColor: '#F59E0B' };
  }
  if (/(doğa|bitki|yeşil|filiz|büyü|fikir)/.test(q)) {
    return { archetype: 'seedy', accentColor: '#4ADE80' };
  }
  if (/(kaya|taş|sakin|sabır|güç|dayanıklı)/.test(q)) {
    return { archetype: 'rocky', accentColor: '#A8A29E' };
  }
  if (/(kod|terminal|ekran|hata|yazılım|sistem)/.test(q)) {
    return { archetype: 'bsod', accentColor: '#2563EB' };
  }
  if (/(derin|katman|yığın|mimari|veri)/.test(q)) {
    return { archetype: 'stacky', accentColor: '#A78BFA' };
  }
  if (/(su|damla|mavi|odak|huzur)/.test(q)) {
    return { archetype: 'dewey', accentColor: '#38BDF8' };
  }
  return { archetype: 'kozmos', accentColor: '#3B82F6' };
}

export function createCustomMascotItem(input: {
  name: string;
  description: string;
  archetype?: MascotArchetype;
  accentColor?: string;
  palette?: MascotPalette;
  accessory?: MascotAccessory;
  expression?: MascotExpression;
  greeting?: string;
}): MascotOption {
  const cleanName = input.name.trim() || 'Özel Maskot';
  const cleanDesc =
    input.description.trim() || `${cleanName} çalışma alanı yol arkadaşı.`;
  const suggested = suggestMascotArchetypeFromPrompt(`${cleanName} ${cleanDesc}`);
  const accentColor =
    input.palette?.primary ?? input.accentColor ?? suggested.accentColor;

  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    tagline: cleanDesc,
    archetype: input.archetype ?? suggested.archetype,
    accentColor,
    palette: input.palette,
    accessory: input.accessory ?? 'none',
    expression: input.expression ?? 'happy',
    greeting: input.greeting?.trim() || undefined,
    isCustom: true,
  };
}

export function addCustomMascotToState(
  state: MascotsState,
  mascot: MascotOption
): MascotsState {
  return {
    selectedMascotId: mascot.id,
    customMascots: [mascot, ...state.customMascots],
  };
}

export function removeCustomMascotFromState(
  state: MascotsState,
  mascotId: string
): MascotsState {
  const nextCustom = state.customMascots.filter((m) => m.id !== mascotId);
  return {
    selectedMascotId:
      state.selectedMascotId === mascotId ? 'none' : state.selectedMascotId,
    customMascots: nextCustom,
  };
}

export function resolveSelectedMascot(state: MascotsState): MascotOption | null {
  if (state.selectedMascotId === 'none') return null;
  return (
    state.customMascots.find((m) => m.id === state.selectedMascotId) ??
    BUILTIN_MASCOTS.find((m) => m.id === state.selectedMascotId) ??
    null
  );
}
