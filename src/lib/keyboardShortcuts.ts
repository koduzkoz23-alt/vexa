export type ShortcutCategoryId =
  | 'sohbet'
  | 'sesli'
  | 'dotlar'
  | 'gezinme'
  | 'belgeler'
  | 'kodlama'
  | 'diger';

export type ShortcutFilterTabId = 'all' | ShortcutCategoryId;

export type SendMessageKeyMode = 'enter' | 'multiline_ctrl_enter' | 'ctrl_enter';

export interface KeyboardShortcutDef {
  id: string;
  category: ShortcutCategoryId;
  label: string;
  description: string;
  defaultBindings: string[];
}

export interface KeyboardShortcutsState {
  sendMessageKey: SendMessageKeyMode;
  bindingsById: Record<string, string[]>;
}

export interface KeyEventLike {
  key: string;
  code?: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export const KEYBOARD_SHORTCUTS_STORAGE_KEY = 'vexa_keyboard_shortcuts_v1';
export const KEYBOARD_PREFS_EVENT = 'vexa-keyboard-prefs-updated';

export const SHORTCUT_CATEGORIES: Array<{
  id: ShortcutCategoryId;
  label: string;
}> = [
  { id: 'sohbet', label: 'Sohbet' },
  { id: 'sesli', label: 'Sesli iletişim' },
  { id: 'dotlar', label: "Dot'lar" },
  { id: 'gezinme', label: 'Gezinme' },
  { id: 'belgeler', label: 'Belgeler' },
  { id: 'kodlama', label: 'Kodlama' },
  { id: 'diger', label: 'Diğer' },
];

export const SHORTCUT_FILTER_TABS: Array<{
  id: ShortcutFilterTabId;
  label: string;
}> = [{ id: 'all', label: 'Tümü' }, ...SHORTCUT_CATEGORIES];

export const SEND_MESSAGE_KEY_OPTIONS: Array<{
  value: SendMessageKeyMode;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    value: 'enter',
    label: 'Enter',
    shortLabel: 'Enter',
    description: 'Enter ile gönder, Shift+Enter ile yeni satır ekle',
  },
  {
    value: 'multiline_ctrl_enter',
    label: 'Çok satırlı promptlar için Ctrl + Enter',
    shortLabel: 'Çok satırlı promptlar için Ctrl + Enter',
    description: 'Tek satırda Enter ile gönder, çok satırlı promptlarda Ctrl+Enter kullan',
  },
  {
    value: 'ctrl_enter',
    label: 'Her zaman Ctrl + Enter',
    shortLabel: 'Her zaman Ctrl + Enter',
    description: 'Her zaman Ctrl+Enter ile gönder, Enter ile yeni satır ekle',
  },
];

export function shouldSubmitMessageOnEnter(params: {
  sendMessageKey: SendMessageKeyMode;
  text: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}): boolean {
  const { sendMessageKey, text, shiftKey, ctrlKey, metaKey } = params;
  if (sendMessageKey === 'ctrl_enter') {
    return ctrlKey || metaKey;
  }
  if (sendMessageKey === 'multiline_ctrl_enter') {
    if (ctrlKey || metaKey) return true;
    if (shiftKey) return false;
    return !text.includes('\n');
  }
  return !shiftKey;
}

const ENV_ACTION_SHORTCUTS: KeyboardShortcutDef[] = Array.from(
  { length: 9 },
  (_, index) => ({
    id: `env-action-${index + 1}`,
    category: 'kodlama' as const,
    label: `Ortam eylemi ${index + 1}`,
    description: 'Bu kısayol yuvasındaki ortam işlemini çalıştır',
    defaultBindings: [],
  })
);

export const DEFAULT_KEYBOARD_SHORTCUTS: KeyboardShortcutDef[] = [
  // Sohbet
  {
    id: 'new-chat',
    category: 'sohbet',
    label: 'Yeni sohbet',
    description: 'Yeni sohbet başlat',
    defaultBindings: ['Ctrl+Shift+O'],
  },
  {
    id: 'branch-chat',
    category: 'sohbet',
    label: 'Sohbetten yeni bir dal oluştur',
    description: 'Mevcut sohbeti dallandır',
    defaultBindings: [],
  },
  {
    id: 'send-background',
    category: 'sohbet',
    label: 'Mesajı arka planda gönder',
    description: 'Oluşturucudaki mevcut mesajı, sohbeti açmadan gönder',
    defaultBindings: ['Ctrl+↵'],
  },
  {
    id: 'send-custom',
    category: 'sohbet',
    label: 'Mesaj gönder (özel)',
    description: 'Mevcut oluşturucu mesajını gönder',
    defaultBindings: [],
  },
  {
    id: 'queue-prompt',
    category: 'sohbet',
    label: 'Promptu sıraya al',
    description: 'Oluşturucudaki mevcut promptu sıraya alınmış mesaj olarak gönder',
    defaultBindings: [],
  },
  {
    id: 'steer-prompt',
    category: 'sohbet',
    label: 'Promptu yönlendir',
    description: 'Oluşturucudaki mevcut promptu yönlendirme mesajı olarak gönder',
    defaultBindings: [],
  },
  {
    id: 'attach-files',
    category: 'sohbet',
    label: 'Dosya ve klasör ekle',
    description: 'Dosya ve klasörleri aktif oluşturucuya ekle',
    defaultBindings: ['Ctrl+U'],
  },
  {
    id: 'clear-prompt',
    category: 'sohbet',
    label: 'Promptu temizle',
    description: 'Oluşturucudaki mevcut promptu temizle',
    defaultBindings: [],
  },
  {
    id: 'copy-last-code',
    category: 'sohbet',
    label: 'Son kod bloğunu kopyala',
    description: 'Mevcut sohbette asistanın son kod bloğunu kopyala',
    defaultBindings: ['Ctrl+Shift+;'],
  },
  {
    id: 'delete-chat',
    category: 'sohbet',
    label: 'Sohbeti sil',
    description: 'Mevcut sohbetin silinmesini onayla',
    defaultBindings: ['Ctrl+Shift+Delete', 'Shift+Win+Backspace'],
  },
  {
    id: 'select-reasoning',
    category: 'sohbet',
    label: 'Akıl yürütme düzeyini seç',
    description: 'Modelin akıl yürütme düzeyi için oluşturucu kontrollerini aç',
    defaultBindings: ['Ctrl+Shift+M'],
  },
  {
    id: 'cycle-reasoning',
    category: 'sohbet',
    label: 'Akıl yürütme düzeyleri arasında geçiş yap',
    description: 'Oluşturucunun akıl yürütme düzeyi seçenekleri arasında geçiş yap',
    defaultBindings: [],
  },
  {
    id: 'increase-reasoning',
    category: 'sohbet',
    label: 'Akıl yürütme düzeyini artır',
    description: 'Mevcut oluşturucunun akıl yürütme düzeyini artır',
    defaultBindings: [],
  },
  {
    id: 'decrease-reasoning',
    category: 'sohbet',
    label: 'Akıl yürütme düzeyini azalt',
    description: 'Mevcut oluşturucunun akıl yürütme düzeyini azalt',
    defaultBindings: [],
  },
  {
    id: 'open-recent-models',
    category: 'sohbet',
    label: 'Son kullanılan modelleri aç',
    description: 'Son kullanılan model, akıl yürütme düzeyi ve hız kombinasyonlarını aç',
    defaultBindings: ['Alt+M'],
  },
  {
    id: 'cycle-speed',
    category: 'sohbet',
    label: 'Hız seçenekleri arasında geçiş yap',
    description: 'Mevcut hızlar arasında sırayla geçiş yap: Standart, Hızlı ve Ultra Hızlı',
    defaultBindings: [],
  },
  {
    id: 'toggle-plan-mode',
    category: 'sohbet',
    label: 'Plan modunu aç/kapat',
    description: 'Mevcut oluşturucuda plan modunu aç veya kapat',
    defaultBindings: [],
  },
  {
    id: 'open-project-picker',
    category: 'sohbet',
    label: 'Proje seçicisini aç',
    description: 'Oluşturucudaki proje seçiciyi aç',
    defaultBindings: ['Ctrl+Alt+Shift+O'],
  },
  {
    id: 'approve-request',
    category: 'sohbet',
    label: 'İsteği onayla',
    description: 'Aktif isteği onayla',
    defaultBindings: ['↵'],
  },
  {
    id: 'reject-request',
    category: 'sohbet',
    label: 'İsteği reddet',
    description: 'Aktif isteği reddet',
    defaultBindings: ['Esc'],
  },

  // Sesli iletişim
  {
    id: 'toggle-dictation',
    category: 'sesli',
    label: 'Mesaj yazma alanında dikteyi aç/kapat',
    description: 'Sohbet yazma alanında dikteyi başlat veya durdur',
    defaultBindings: [],
  },

  // Dot'lar
  {
    id: 'open-dot',
    category: 'dotlar',
    label: "Dot'unu aç",
    description: 'Dot ile konuşmanı aç',
    defaultBindings: ['Ctrl+.'],
  },

  // Gezinme
  {
    id: 'toggle-sidebar',
    category: 'gezinme',
    label: 'Kenar çubuğunu değiştir',
    description: 'Kenar çubuğunu göster veya gizle',
    defaultBindings: ['Ctrl+Shift+S'],
  },
  {
    id: 'focus-composer',
    category: 'gezinme',
    label: 'Ana sohbete odaklan',
    description: 'Klavye odağını ana sohbet oluşturucuya taşı',
    defaultBindings: ['Shift+Esc'],
  },
  {
    id: 'toggle-fullscreen',
    category: 'gezinme',
    label: 'Tam görünüm',
    description: 'Tam görünüme geç veya tam görünümden çık',
    defaultBindings: ['Ctrl+Shift+F'],
  },
  {
    id: 'switch-chat',
    category: 'gezinme',
    label: 'Sohbete geç...',
    description: 'Sohbet ara ve geçiş yap',
    defaultBindings: ['Ctrl+K'],
  },

  // Belgeler
  {
    id: 'submit-annotations',
    category: 'belgeler',
    label: 'Ek açıklamaları gönder',
    description: 'Odaktaki çıktıda beklemede olan ek açıklamaları gönder',
    defaultBindings: ['Ctrl+↵'],
  },
  {
    id: 'focus-content-controls',
    category: 'belgeler',
    label: 'İçerik denetimlerine odaklan',
    description:
      'Klavye odağını Sayfa düzenleyicisinden mevcut içeriğin denetimlerine taşı',
    defaultBindings: ['Shift+F10'],
  },
  {
    id: 'copy-doc-link',
    category: 'belgeler',
    label: 'Belge bağlantısını kopyala',
    description: 'Geçerli belgenin bağlantısını panoya kopyala',
    defaultBindings: [],
  },
  {
    id: 'bullet-list',
    category: 'belgeler',
    label: 'Madde işaretli liste',
    description: 'Sayfadaki seçili metni madde işaretli liste olarak biçimlendir',
    defaultBindings: ['Ctrl+Alt+5', 'Ctrl+Shift+8'],
  },
  {
    id: 'numbered-list',
    category: 'belgeler',
    label: 'Numaralı liste',
    description: 'Sayfadaki seçili metni numaralı liste olarak biçimlendir',
    defaultBindings: ['Ctrl+Alt+4', 'Ctrl+Shift+9'],
  },
  {
    id: 'checklist',
    category: 'belgeler',
    label: 'Kontrol listesi',
    description:
      'Sayfadaki seçili metin için kontrol listesi biçimlendirmesini aç/kapat',
    defaultBindings: ['Ctrl+Alt+6'],
  },
  {
    id: 'artifacts-line',
    category: 'belgeler',
    label: 'Çıktılar: Çizgi',
    description: "Kanvas'a, Slaytlar'a veya E-Tablolar'a çizgi ekle",
    defaultBindings: ['L'],
  },
  {
    id: 'artifacts-circle',
    category: 'belgeler',
    label: 'Çıktılar: Daire',
    description: "Kanvas'a, Slaytlar'a veya E-Tablolar'a daire ve oval şekiller ekle",
    defaultBindings: ['O'],
  },
  {
    id: 'artifacts-rect',
    category: 'belgeler',
    label: 'Çıktılar: Dikdörtgen',
    description: "Kanvas'a, Slaytlar'a veya E-Tablolar'a dikdörtgen ekle",
    defaultBindings: ['R'],
  },
  {
    id: 'artifacts-pan',
    category: 'belgeler',
    label: 'Çıktılar: Kaydır',
    description: 'İçeriğin görünüm alanını kaydır',
    defaultBindings: ['H'],
  },
  {
    id: 'artifacts-text',
    category: 'belgeler',
    label: 'Çıktılar: Metin',
    description: "Kanvas'a, Slaytlar'a veya E-Tablolar'a metin ekle",
    defaultBindings: ['T'],
  },
  {
    id: 'artifacts-note',
    category: 'belgeler',
    label: 'Çıktılar: Not',
    description: "Kanvas'a yapışkan notlar yerleştir",
    defaultBindings: ['N'],
  },
  {
    id: 'artifacts-arrow',
    category: 'belgeler',
    label: 'Çıktılar: Ok',
    description: "Kanvas'a, Slaytlar'a veya E-Tablolar'a ok ekle",
    defaultBindings: ['A'],
  },
  {
    id: 'artifacts-select',
    category: 'belgeler',
    label: 'Çıktılar: Seç',
    description: 'Çıktıdaki öğeleri seç ve taşı',
    defaultBindings: ['V'],
  },
  {
    id: 'canvas-ask-ai',
    category: 'belgeler',
    label: "Kanvas: Vexa'ya sor",
    description: 'İşaretçinin bulunduğu yerde bir Kanvas promptu aç',
    defaultBindings: ['/', 'Shift+?'],
  },
  {
    id: 'sheet-link',
    category: 'belgeler',
    label: 'Sayfa bağlantısı ekle veya düzenle',
    description:
      'E-tablodaki aktif hücreye bağlantı ekle veya mevcut bağlantıyı düzenle',
    defaultBindings: ['Ctrl+K'],
  },
  {
    id: 'page-comment',
    category: 'belgeler',
    label: 'Sayfaya yorum ekle',
    description:
      'Seçili Sayfa içeriğine veya imlecin bulunduğu kelimeye yorum ekle',
    defaultBindings: ['Ctrl+Alt+M'],
  },
  {
    id: 'slide-link',
    category: 'belgeler',
    label: 'Slayt bağlantısı ekle veya düzenle',
    description:
      'Slayttaki geçerli seçime bağlantı ekle veya mevcut bağlantıyı düzenle',
    defaultBindings: ['Ctrl+K'],
  },
  {
    id: 'slide-duplicate',
    category: 'belgeler',
    label: 'Sunumdaki seçili öğeleri çoğalt',
    description: 'Geçerli slayttaki seçili nesnelerin bir kopyasını oluştur',
    defaultBindings: ['Ctrl+D'],
  },

  // Kodlama
  {
    id: 'toggle-nav-panel',
    category: 'kodlama',
    label: 'Gezinme panelini aç/kapat',
    description:
      'Sayfanın gezinme panelini veya kod görüntüleyicisinin dosya ağacını göster ya da gizle',
    defaultBindings: ['Ctrl+Shift+E'],
  },
  {
    id: 'create-branch',
    category: 'kodlama',
    label: 'Dal oluştur',
    description: 'Dal oluşturma seçeneklerini aç',
    defaultBindings: [],
  },
  {
    id: 'create-draft-pr',
    category: 'kodlama',
    label: 'Taslak PR oluştur',
    description: 'Taslak pull request oluşturma seçeneklerini aç',
    defaultBindings: [],
  },
  {
    id: 'merge-pr',
    category: 'kodlama',
    label: "PR'yi birleştir",
    description: 'Pull request birleştirme seçeneklerini aç',
    defaultBindings: [],
  },
  ...ENV_ACTION_SHORTCUTS,

  // Diğer
  {
    id: 'open-shortcut-settings',
    category: 'diger',
    label: 'Klavye kısayolu ayarlarını aç',
    description: 'Klavye kısayollarını özelleştir',
    defaultBindings: [],
  },
  {
    id: 'show-shortcuts',
    category: 'diger',
    label: 'Klavye kısayollarını göster',
    description: 'Klavye kısayolları kılavuzunu aç',
    defaultBindings: ['Ctrl+/'],
  },
];

export function createDefaultKeyboardShortcutsState(): KeyboardShortcutsState {
  const bindingsById: Record<string, string[]> = {};
  for (const item of DEFAULT_KEYBOARD_SHORTCUTS) {
    bindingsById[item.id] = [...item.defaultBindings];
  }
  return {
    sendMessageKey: 'enter',
    bindingsById,
  };
}

export function loadKeyboardShortcutsState(): KeyboardShortcutsState {
  const defaults = createDefaultKeyboardShortcutsState();
  try {
    const raw = localStorage.getItem(KEYBOARD_SHORTCUTS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<KeyboardShortcutsState>;
    const sendMessageKey: SendMessageKeyMode =
      parsed.sendMessageKey === 'ctrl_enter' ||
      parsed.sendMessageKey === 'multiline_ctrl_enter'
        ? parsed.sendMessageKey
        : 'enter';
    const nextBindings: Record<string, string[]> = { ...defaults.bindingsById };
    if (parsed.bindingsById && typeof parsed.bindingsById === 'object') {
      for (const item of DEFAULT_KEYBOARD_SHORTCUTS) {
        const stored = parsed.bindingsById[item.id];
        if (Array.isArray(stored)) {
          nextBindings[item.id] = stored.filter(
            (v): v is string => typeof v === 'string' && v.trim().length > 0
          );
        }
      }
    }
    return {
      sendMessageKey,
      bindingsById: nextBindings,
    };
  } catch {
    return defaults;
  }
}

export function saveKeyboardShortcutsState(state: KeyboardShortcutsState): void {
  try {
    localStorage.setItem(KEYBOARD_SHORTCUTS_STORAGE_KEY, JSON.stringify(state));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(KEYBOARD_PREFS_EVENT));
    }
  } catch {
    // Ignore storage quota issues
  }
}

export function hasCustomKeyboardShortcuts(
  state: KeyboardShortcutsState
): boolean {
  if (state.sendMessageKey !== 'enter') return true;
  for (const item of DEFAULT_KEYBOARD_SHORTCUTS) {
    const current = state.bindingsById[item.id] ?? [];
    if (current.length !== item.defaultBindings.length) return true;
    for (let i = 0; i < current.length; i += 1) {
      if (current[i] !== item.defaultBindings[i]) return true;
    }
  }
  return false;
}

const MODIFIER_ONLY_KEYS = new Set([
  'Control',
  'Shift',
  'Alt',
  'Meta',
  'OS',
  'CapsLock',
  'NumLock',
  'ScrollLock',
]);

function normalizeMainKeyLabel(event: KeyEventLike): string | null {
  const raw = event.key;
  if (!raw || MODIFIER_ONLY_KEYS.has(raw) || raw === 'Dead' || raw === 'Unidentified') {
    return null;
  }

  if (raw === 'Enter') return '↵';
  if (raw === 'Escape') return 'Esc';
  if (raw === ' ') return 'Space';
  if (raw === 'ArrowUp') return '↑';
  if (raw === 'ArrowDown') return '↓';
  if (raw === 'ArrowLeft') return '←';
  if (raw === 'ArrowRight') return '→';
  if (raw === 'Delete') return 'Delete';
  if (raw === 'Backspace') return 'Backspace';
  if (raw === 'Tab') return 'Tab';

  if (event.code && event.code.startsWith('Digit')) {
    return event.code.slice(5);
  }
  if (/^F\d{1,2}$/i.test(raw)) {
    return raw.toUpperCase();
  }
  if (raw.length === 1) {
    return raw.toLocaleUpperCase('en-US');
  }
  return raw;
}

export function formatShortcutFromKeyEvent(event: KeyEventLike): string | null {
  const mainKey = normalizeMainKeyLabel(event);
  if (!mainKey) return null;

  const parts: string[] = [];
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  if (event.metaKey) parts.push('Win');
  parts.push(mainKey);
  return parts.join('+');
}

export function normalizeComboForMatch(combo: string): string {
  return combo
    .trim()
    .replace(/Enter/gi, '↵')
    .replace(/\s+/g, '')
    .toLocaleLowerCase('en-US');
}

export function matchesKeyEventToBindings(
  event: KeyEventLike,
  bindings: string[]
): boolean {
  const pressed = formatShortcutFromKeyEvent(event);
  if (!pressed) return false;
  const target = normalizeComboForMatch(pressed);
  return bindings.some((b) => normalizeComboForMatch(b) === target);
}

export interface ShortcutConflict {
  shortcutId: string;
  label: string;
  bindingIndex: number;
}

export function findShortcutConflicts(
  combo: string,
  bindingsById: Record<string, string[]>,
  excludeShortcutId?: string
): ShortcutConflict[] {
  const normalizedTarget = normalizeComboForMatch(combo);
  if (!normalizedTarget) return [];
  const conflicts: ShortcutConflict[] = [];

  for (const def of DEFAULT_KEYBOARD_SHORTCUTS) {
    if (def.id === excludeShortcutId) continue;
    const current = bindingsById[def.id] ?? [];
    current.forEach((binding, bindingIndex) => {
      if (normalizeComboForMatch(binding) === normalizedTarget) {
        conflicts.push({
          shortcutId: def.id,
          label: def.label,
          bindingIndex,
        });
      }
    });
  }
  return conflicts;
}

export function setShortcutBinding(
  state: KeyboardShortcutsState,
  shortcutId: string,
  bindingIndex: number,
  combo: string
): KeyboardShortcutsState {
  const existing = [...(state.bindingsById[shortcutId] ?? [])];
  if (bindingIndex >= existing.length) {
    existing.push(combo);
  } else {
    existing[bindingIndex] = combo;
  }
  const deduplicated = Array.from(
    new Map(
      existing.map((b) => [normalizeComboForMatch(b), b])
    ).values()
  );
  return {
    ...state,
    bindingsById: {
      ...state.bindingsById,
      [shortcutId]: deduplicated,
    },
  };
}

export function removeShortcutBinding(
  state: KeyboardShortcutsState,
  shortcutId: string,
  bindingIndex: number
): KeyboardShortcutsState {
  const existing = state.bindingsById[shortcutId] ?? [];
  return {
    ...state,
    bindingsById: {
      ...state.bindingsById,
      [shortcutId]: existing.filter((_, idx) => idx !== bindingIndex),
    },
  };
}

export function clearConflictingBindings(
  state: KeyboardShortcutsState,
  combo: string,
  keepShortcutId: string
): KeyboardShortcutsState {
  const target = normalizeComboForMatch(combo);
  const nextBindings: Record<string, string[]> = {};
  for (const [id, list] of Object.entries(state.bindingsById)) {
    if (id === keepShortcutId) {
      nextBindings[id] = [...list];
    } else {
      nextBindings[id] = list.filter(
        (item) => normalizeComboForMatch(item) !== target
      );
    }
  }
  return {
    ...state,
    bindingsById: nextBindings,
  };
}

export interface FilteredShortcutSection {
  id: ShortcutCategoryId;
  label: string;
  includeSendMessageRow: boolean;
  items: KeyboardShortcutDef[];
}

export function filterKeyboardShortcutSections(
  activeTab: ShortcutFilterTabId,
  query: string,
  bindingsById: Record<string, string[]>
): FilteredShortcutSection[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');

  const categoriesToScan =
    activeTab === 'all'
      ? SHORTCUT_CATEGORIES
      : SHORTCUT_CATEGORIES.filter((c) => c.id === activeTab);

  const sections: FilteredShortcutSection[] = [];

  for (const cat of categoriesToScan) {
    const includeSendMessageRow =
      cat.id === 'sohbet' &&
      (!q ||
        'mesaj gönder'.includes(q) ||
        "enter'ın ne zaman prompt göndereceğini veya yeni satır ekleyeceğini seç".includes(q) ||
        'enter'.includes(q));

    const items = DEFAULT_KEYBOARD_SHORTCUTS.filter((item) => {
      if (item.category !== cat.id) return false;
      if (!q) return true;
      const bindings = bindingsById[item.id] ?? [];
      return (
        item.label.toLocaleLowerCase('tr-TR').includes(q) ||
        item.description.toLocaleLowerCase('tr-TR').includes(q) ||
        bindings.some((b) => b.toLocaleLowerCase('tr-TR').includes(q)) ||
        (bindings.length === 0 && 'atanmadı'.includes(q))
      );
    });

    if (includeSendMessageRow || items.length > 0) {
      sections.push({
        id: cat.id,
        label: cat.label,
        includeSendMessageRow,
        items,
      });
    }
  }

  return sections;
}
