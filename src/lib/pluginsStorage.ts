import {
  PLUGIN_CATEGORIES,
  type PluginItem,
  type SkillItem,
} from '../data/pluginsCatalog.ts';
import type { PluginPermissionPolicy } from './settingsCatalog.ts';

export const STORAGE_CONNECTED_PLUGINS_KEY = 'vexa_connected_plugins_v1';
export const STORAGE_CUSTOM_PLUGINS_KEY = 'vexa_custom_plugins_v1';
export const STORAGE_CUSTOM_SKILLS_KEY = 'vexa_custom_skills_v1';
export const STORAGE_PLUGIN_PERMISSION_KEY = 'vexa_plugin_permission_v1';
export const STORAGE_PLUGIN_ACCOUNTS_KEY = 'vexa_plugin_accounts_v1';
export const STORAGE_SAVED_PLUGIN_EMAILS_KEY = 'vexa_saved_plugin_emails_v1';
export const PLUGIN_CONNECTIONS_UPDATED_EVENT = 'vexa:plugin-connections-updated';

export type PluginFilterScope = 'all' | 'created';

export interface PluginAccountConnection {
  pluginId: string;
  email: string;
  displayName: string;
  providerLabel: string;
  grantedScopes: string[];
  connectedAt: string;
}

export interface SavedPluginEmail {
  email: string;
  displayName: string;
  photoURL?: string;
  signedOut?: boolean;
  lastUsedAt?: string;
}

export interface PluginPermissionScope {
  id: string;
  title: string;
  details: string;
}

export interface PluginDetailMeta {
  capabilities: string;
  developer: string;
  categoryLabel: string;
  version: string;
  appSummary: string;
  shortTagline: string;
  websiteUrl: string;
  privacyUrl: string;
  termsUrl: string;
}

export interface PluginPromptSuggestion {
  id: string;
  text: string;
}

export function validatePluginEmail(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return {
      valid: false,
      normalized,
      error: 'Lütfen bir e-posta adresi girin.',
    };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Geçerli bir e-posta adresi girin (ör. adiniz@gmail.com).',
    };
  }
  return { valid: true, normalized };
}

export function getDisplayNameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? '';
  const cleaned = local.replace(/[._-]+/g, ' ').trim();
  if (!cleaned) return 'Hesap';
  return cleaned
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase('tr-TR') + part.slice(1))
    .join(' ');
}

export function getPluginProviderLabel(plugin: Pick<PluginItem, 'id' | 'name'>): string {
  const key = `${plugin.id} ${plugin.name}`.toLocaleLowerCase('tr-TR');
  if (key.includes('google') || key.includes('gmail') || key.includes('gdrive')) {
    return 'Google';
  }
  if (key.includes('outlook') || key.includes('microsoft') || key.includes('onedrive') || key.includes('teams')) {
    return 'Microsoft';
  }
  if (key.includes('icloud') || key.includes('apple')) {
    return 'Apple';
  }
  if (key.includes('github')) {
    return 'GitHub';
  }
  if (key.includes('slack')) {
    return 'Slack';
  }
  if (key.includes('notion')) {
    return 'Notion';
  }
  if (key.includes('figma')) {
    return 'Figma';
  }
  if (key.includes('dropbox')) {
    return 'Dropbox';
  }
  if (key.includes('spotify')) {
    return 'Spotify';
  }
  if (key.includes('discord')) {
    return 'Discord';
  }
  return plugin.name;
}

export function getPluginPermissionScopes(
  plugin: Pick<PluginItem, 'id' | 'name' | 'categoryId'>
): PluginPermissionScope[] {
  const key = `${plugin.id} ${plugin.name}`.toLocaleLowerCase('tr-TR');

  if (key.includes('calendar') || key.includes('takvim')) {
    return [
      {
        id: 'calendar.availability',
        title: 'Erişiminizin olduğu Google takvimlerinde müsaitlik durumunu görün.',
        details:
          'Boş/meşgul zaman aralıklarını kontrol ederek toplantı planlama ve günlük odak blokları önermek için kullanılır. Etkinlik içeriğini izniniz olmadan değiştirmez.',
      },
      {
        id: 'calendar.events.rw',
        title: 'Tüm takvimlerinizdeki etkinlikleri görüntüleme ve düzenleme.',
        details:
          'İstediğinizde yaklaşan toplantılarınızı özetler, yeni etkinlik oluşturur veya saat/katılımcı güncellemelerini uygular.',
      },
      {
        id: 'calendar.list.read',
        title: 'Takvim uygulamanız üzerinden erişebileceğiniz tüm takvimleri görme ve indirme.',
        details:
          'Birincil ve paylaşılan takvim listesini okuyarak bağlam oluşturur ve çoklu takvim çakışmalarını tespit eder.',
      },
    ];
  }

  if (key.includes('gmail') || key.includes('mail') || key.includes('eposta') || key.includes('e-posta') || key.includes('outlook')) {
    return [
      {
        id: 'mail.read',
        title: 'E-posta iletilerinizi ve konu başlıklarını görüntüleyin.',
        details:
          'Gelen kutunuzdaki önemli mesajları özetlemek, arama yapmak ve yanıt bağlamı çıkarmak için salt okunur erişim sağlar.',
      },
      {
        id: 'mail.drafts',
        title: 'Sizin adınıza taslak oluşturma ve yanıt önerileri hazırlama.',
        details:
          'Gönderim yapmadan önce her zaman taslağı incelemenize ve onaylamanıza olanak tanır.',
      },
      {
        id: 'mail.labels',
        title: 'Etiketleri ve klasör yapısını okuma ve düzenleme.',
        details:
          'İletileri öncelik veya proje konularına göre sınıflandırmanıza yardımcı olur.',
      },
    ];
  }

  if (key.includes('drive') || key.includes('dropbox') || key.includes('onedrive') || key.includes('box')) {
    return [
      {
        id: 'files.metadata.read',
        title: 'Dosya ve klasör adları ile meta verilerini görüntüleme.',
        details:
          'Çalışma alanınızdaki belgeleri hızlıca bulmak ve doğru kaynağı seçmek için klasör yapısını okur.',
      },
      {
        id: 'files.content.read',
        title: 'Seçtiğiniz belgeleri okuma ve özetleme.',
        details:
          'Sohbet içinde referans verdiğiniz dosyaları analiz eder, tablo ve rapor çıkarımları üretir.',
      },
      {
        id: 'files.write',
        title: 'Vexa üzerinden oluşturulan yeni dosyaları hesabınıza kaydetme.',
        details:
          'Yalnızca açıkça talep ettiğinizde yeni belge veya dışa aktarım dosyası yükler.',
      },
    ];
  }

  if (key.includes('github') || key.includes('gitlab') || key.includes('codex') || plugin.categoryId === 'gelistirici') {
    return [
      {
        id: 'repo.read',
        title: 'Erişiminizin olduğu depoları, dalları ve kod dosyalarını okuma.',
        details:
          'Kod inceleme, hata tespiti ve mimari özetleme işlemleri için salt okunur depo erişimi sağlar.',
      },
      {
        id: 'issues.rw',
        title: 'Görevleri (Issue) ve çekme isteklerini (PR) görüntüleme ve yorumlama.',
        details:
          'PR özetleri hazırlar ve onayınızla değişiklik veya takip yorumu ekler.',
      },
      {
        id: 'profile.email',
        title: 'Hesap e-posta adresinizi ve temel geliştirici profilinizi doğrulama.',
        details:
          'Bağlantıyı doğru hesapla eşleştirmek ve izinleri yönetmek için kullanılır.',
      },
    ];
  }

  return [
    {
      id: `${plugin.id}.profile`,
      title: `${plugin.name} hesabınızdaki temel profil ve e-posta bilgisini görme.`,
      details:
        'Bağlantının hangi hesaba ait olduğunu doğrulamak ve Ayarlar > Eklentiler üzerinden yönetebilmeniz için kullanılır.',
    },
    {
      id: `${plugin.id}.read`,
      title: `${plugin.name} verilerinizi okuma ve sohbet bağlamına aktarma.`,
      details:
        'Sorularınıza daha doğru yanıt verebilmek için ilgili kayıtları ve içerikleri yalnızca istek üzerine okur.',
    },
    {
      id: `${plugin.id}.actions`,
      title: `Onayınızla ${plugin.name} üzerinde işlem oluşturma veya güncelleme.`,
      details:
        'Varsayılan eklenti izin politikanıza göre değişiklik yapmadan önce her zaman onayınızı ister.',
    },
  ];
}

export function getPluginDetailMeta(plugin: PluginItem): PluginDetailMeta {
  const categoryLabel =
    PLUGIN_CATEGORIES.find((cat) => cat.id === plugin.categoryId)?.label ?? 'Eklenti';
  const provider = getPluginProviderLabel(plugin);
  const key = `${plugin.id} ${plugin.name}`.toLocaleLowerCase('tr-TR');

  const isGoogleCalendar = key.includes('calendar') || key.includes('takvim');
  const developer =
    plugin.source === 'created'
      ? 'Özel Eklenti'
      : provider === plugin.name
        ? 'Vexa'
        : `${provider} / Vexa`;

  const slug = encodeURIComponent(plugin.id.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'plugin');

  return {
    capabilities: isGoogleCalendar ? 'Etkileşimli, Yazma' : 'Okuma, Etkileşimli',
    developer,
    categoryLabel,
    version: plugin.source === 'created' ? '1.0.0' : isGoogleCalendar ? '1.2.7' : '1.1.0',
    appSummary: isGoogleCalendar
      ? 'Etkinlikleri ve müsaitlik durumunu sorgulayın.'
      : plugin.description,
    shortTagline: isGoogleCalendar
      ? 'Takvim etkinliklerini ve müsaitlik durumunu yönetin'
      : plugin.description,
    websiteUrl: plugin.endpointUrl || `https://vexa.app/eklentiler/${slug}`,
    privacyUrl: 'https://vexa.app/gizlilik',
    termsUrl: 'https://vexa.app/kullanim-sartlari',
  };
}

export function getPluginPromptSuggestions(plugin: PluginItem): PluginPromptSuggestion[] {
  const key = `${plugin.id} ${plugin.name}`.toLocaleLowerCase('tr-TR');

  if (key.includes('calendar') || key.includes('takvim')) {
    return [
      {
        id: 'cal-tomorrow',
        text: 'Yarınki programıma bak, odak blokları ve öncelikli toplantılarla gerçekçi bir gün planı oluştur.',
      },
      {
        id: 'cal-last4w',
        text: 'Son 4 haftadaki toplantılarımı analiz et; zamanımın dağılımını özetle ve 3 iyileştirme öner.',
      },
      {
        id: 'cal-next',
        text: 'Bir sonraki toplantım için kısa brifing ver: katılımcılar, gündem, hedefler ve sorulacak sorular.',
      },
    ];
  }

  if (key.includes('gmail') || key.includes('mail') || key.includes('outlook')) {
    return [
      {
        id: 'mail-unread',
        text: 'Son 48 saatteki önemli ve yanıt bekleyen e-postalarımı öncelik sırasına göre özetle.',
      },
      {
        id: 'mail-draft',
        text: 'Bugünkü toplantı notlarına göre takip e-postası taslağı hazırla.',
      },
      {
        id: 'mail-tasks',
        text: 'Bu hafta gelen iletilerden çıkmış aksiyon maddelerini ve son tarihleri listele.',
      },
    ];
  }

  if (key.includes('drive') || key.includes('dropbox') || key.includes('onedrive')) {
    return [
      {
        id: 'drive-recent',
        text: 'Son güncellenen proje dosyalarımı listele ve kritik değişiklikleri özetle.',
      },
      {
        id: 'drive-compare',
        text: 'Aynı projeye ait rapor sürümlerini karşılaştırıp farkları çıkar.',
      },
      {
        id: 'drive-organize',
        text: 'Dağınık klasör yapım için temiz bir arşivleme ve adlandırma planı öner.',
      },
    ];
  }

  return [
    {
      id: `${plugin.id}-p1`,
      text: `${plugin.name} verilerimi kullanarak bugünkü önceliklerim için hızlı bir özet hazırla.`,
    },
    {
      id: `${plugin.id}-p2`,
      text: `${plugin.name} ile tekrarlayan iş akışlarımı hızlandıracak 3 otomasyon önerisi ver.`,
    },
    {
      id: `${plugin.id}-p3`,
      text: `${plugin.name} üzerinden son hareketlerimi inceleyip dikkat etmem gereken noktaları çıkar.`,
    },
  ];
}

export function filterPlugins(
  plugins: PluginItem[],
  options: {
    query: string;
    categoryId: string | 'all';
    scope: PluginFilterScope;
  }
): PluginItem[] {
  const q = options.query.trim().toLocaleLowerCase('tr-TR');

  return plugins.filter((plugin) => {
    if (options.categoryId !== 'all' && plugin.categoryId !== options.categoryId) {
      return false;
    }
    if (options.scope === 'created' && plugin.source !== 'created') {
      return false;
    }
    if (q) {
      const matchName = plugin.name.toLocaleLowerCase('tr-TR').includes(q);
      const matchDesc = plugin.description.toLocaleLowerCase('tr-TR').includes(q);
      if (!matchName && !matchDesc) return false;
    }
    return true;
  });
}

export function filterSkills(skills: SkillItem[], query: string): SkillItem[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  if (!q) return skills;
  return skills.filter(
    (s) =>
      s.name.toLocaleLowerCase('tr-TR').includes(q) ||
      s.description.toLocaleLowerCase('tr-TR').includes(q) ||
      s.tag.toLocaleLowerCase('tr-TR').includes(q)
  );
}

export function applyConnectPlugin(
  state: {
    connectedIds: string[];
    accounts: Record<string, PluginAccountConnection>;
    savedEmails: SavedPluginEmail[];
  },
  connection: PluginAccountConnection
): {
  connectedIds: string[];
  accounts: Record<string, PluginAccountConnection>;
  savedEmails: SavedPluginEmail[];
} {
  const normalizedEmail = connection.email.trim().toLowerCase();
  const nextConnected = state.connectedIds.includes(connection.pluginId)
    ? state.connectedIds
    : [...state.connectedIds, connection.pluginId];

  const nextAccounts: Record<string, PluginAccountConnection> = {
    ...state.accounts,
    [connection.pluginId]: {
      ...connection,
      email: normalizedEmail,
    },
  };

  const existing = state.savedEmails.filter(
    (entry) => entry.email.trim().toLowerCase() !== normalizedEmail
  );
  const nextSavedEmails: SavedPluginEmail[] = [
    {
      email: normalizedEmail,
      displayName: connection.displayName.trim() || getDisplayNameFromEmail(normalizedEmail),
      signedOut: false,
      lastUsedAt: connection.connectedAt,
    },
    ...existing,
  ].slice(0, 8);

  return {
    connectedIds: nextConnected,
    accounts: nextAccounts,
    savedEmails: nextSavedEmails,
  };
}

export function applyDisconnectPlugin(
  state: {
    connectedIds: string[];
    accounts: Record<string, PluginAccountConnection>;
  },
  pluginId: string
): {
  connectedIds: string[];
  accounts: Record<string, PluginAccountConnection>;
} {
  const nextConnected = state.connectedIds.filter((id) => id !== pluginId);
  const nextAccounts = { ...state.accounts };
  delete nextAccounts[pluginId];
  return {
    connectedIds: nextConnected,
    accounts: nextAccounts,
  };
}

function notifyPluginConnectionsUpdated(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event(PLUGIN_CONNECTIONS_UPDATED_EVENT));
  }
}

export function loadConnectedPluginIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_CONNECTED_PLUGINS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveConnectedPluginIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_CONNECTED_PLUGINS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

export function loadPluginAccountConnections(): Record<string, PluginAccountConnection> {
  try {
    const raw = localStorage.getItem(STORAGE_PLUGIN_ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PluginAccountConnection>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function savePluginAccountConnections(
  accounts: Record<string, PluginAccountConnection>
): void {
  try {
    localStorage.setItem(STORAGE_PLUGIN_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore
  }
}

export function loadSavedPluginEmails(): SavedPluginEmail[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_PLUGIN_EMAILS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedPluginEmail[];
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item.email === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveSavedPluginEmails(emails: SavedPluginEmail[]): void {
  try {
    localStorage.setItem(STORAGE_SAVED_PLUGIN_EMAILS_KEY, JSON.stringify(emails.slice(0, 8)));
  } catch {
    // Ignore
  }
}

export function connectPluginWithAccount(
  plugin: Pick<PluginItem, 'id' | 'name'>,
  options: {
    email: string;
    displayName?: string;
    grantedScopes: string[];
  }
): {
  connectedIds: string[];
  accounts: Record<string, PluginAccountConnection>;
  savedEmails: SavedPluginEmail[];
} {
  const normalizedEmail = options.email.trim().toLowerCase();
  const connection: PluginAccountConnection = {
    pluginId: plugin.id,
    email: normalizedEmail,
    displayName: options.displayName?.trim() || getDisplayNameFromEmail(normalizedEmail),
    providerLabel: getPluginProviderLabel(plugin),
    grantedScopes: options.grantedScopes,
    connectedAt: new Date().toISOString(),
  };

  const next = applyConnectPlugin(
    {
      connectedIds: loadConnectedPluginIds(),
      accounts: loadPluginAccountConnections(),
      savedEmails: loadSavedPluginEmails(),
    },
    connection
  );

  saveConnectedPluginIds(next.connectedIds);
  savePluginAccountConnections(next.accounts);
  saveSavedPluginEmails(next.savedEmails);
  notifyPluginConnectionsUpdated();
  return next;
}

export function disconnectPluginAccount(pluginId: string): {
  connectedIds: string[];
  accounts: Record<string, PluginAccountConnection>;
} {
  const next = applyDisconnectPlugin(
    {
      connectedIds: loadConnectedPluginIds(),
      accounts: loadPluginAccountConnections(),
    },
    pluginId
  );

  saveConnectedPluginIds(next.connectedIds);
  savePluginAccountConnections(next.accounts);
  notifyPluginConnectionsUpdated();
  return next;
}

export function loadCustomPlugins(): PluginItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_PLUGINS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PluginItem[];
    return Array.isArray(parsed)
      ? parsed.map((p) => ({ ...p, source: 'created' as const }))
      : [];
  } catch {
    return [];
  }
}

export function saveCustomPlugins(plugins: PluginItem[]): void {
  try {
    localStorage.setItem(STORAGE_CUSTOM_PLUGINS_KEY, JSON.stringify(plugins));
  } catch {
    // Ignore
  }
}

export function loadCustomSkills(): SkillItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_SKILLS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SkillItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomSkills(skills: SkillItem[]): void {
  try {
    localStorage.setItem(STORAGE_CUSTOM_SKILLS_KEY, JSON.stringify(skills));
  } catch {
    // Ignore
  }
}

export function loadPluginPermissionPolicy(): PluginPermissionPolicy {
  try {
    const raw = localStorage.getItem(STORAGE_PLUGIN_PERMISSION_KEY);
    if (raw === 'always_ask' || raw === 'read_only' || raw === 'allow_low_risk') {
      return raw;
    }
  } catch {
    // Ignore
  }
  return 'allow_low_risk';
}

export function savePluginPermissionPolicy(policy: PluginPermissionPolicy): void {
  try {
    localStorage.setItem(STORAGE_PLUGIN_PERMISSION_KEY, policy);
  } catch {
    // Ignore
  }
}
