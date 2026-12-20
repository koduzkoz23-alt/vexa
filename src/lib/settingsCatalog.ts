export type SettingsSectionId =
  | 'security-signin'
  | 'account'
  | 'parental-controls'
  | 'trusted-contact'
  | 'safety-wellbeing'
  | 'usage'
  | 'billing'
  | 'general'
  | 'appearance'
  | 'notifications'
  | 'voice'
  | 'personalization'
  | 'mascots'
  | 'keyboard'
  | 'archived-chats'
  | 'storage'
  | 'data-controls'
  | 'plugins'
  | 'passwords'
  | 'code-review';

export interface SettingsNavItem {
  id: SettingsSectionId;
  label: string;
  keywords: string;
}

export interface SettingsNavGroup {
  id: string;
  title: string;
  items: SettingsNavItem[];
}

export const SETTINGS_NAV_GROUPS: SettingsNavGroup[] = [
  {
    id: 'hesap',
    title: 'Hesap',
    items: [
      { id: 'security-signin', label: 'Güvenlik ve giriş', keywords: 'parola oturum 2fa güvenlik' },
      { id: 'account', label: 'Hesap', keywords: 'profil e-posta hesap' },
      { id: 'parental-controls', label: 'Ebeveyn denetimleri', keywords: 'aile çocuk kısıt' },
      { id: 'trusted-contact', label: 'Güvenilir kişi', keywords: 'kurtarma kişi destek' },
      { id: 'safety-wellbeing', label: 'Güvenlik ve esenlik', keywords: 'sağlık esenlik mola' },
      { id: 'usage', label: 'Kullanım', keywords: 'kota mesaj limit kullanım' },
      { id: 'billing', label: 'Faturalama', keywords: 'plan ödeme abonelik fatura' },
    ],
  },
  {
    id: 'uygulama',
    title: 'Uygulama',
    items: [
      { id: 'general', label: 'Genel', keywords: 'site senkronizasyon dil genel ayar' },
      { id: 'appearance', label: 'Görünüm', keywords: 'tema koyu yazı tipi görünüm' },
      { id: 'notifications', label: 'Bildirimler', keywords: 'uyarı e-posta bildirim' },
      { id: 'voice', label: 'Ses', keywords: 'mikrofon konuşma hızı tts ses' },
      { id: 'personalization', label: 'Kişiselleştirme', keywords: 'notlar stil ton bellek' },
      { id: 'mascots', label: 'Maskotlar', keywords: 'avatar eşlikçi maskot' },
      { id: 'keyboard', label: 'Klavye', keywords: 'kısayol tuş klavye' },
    ],
  },
  {
    id: 'veri-gizlilik',
    title: 'Veri ve Gizlilik',
    items: [
      { id: 'archived-chats', label: 'Arşivlenmiş sohbetler', keywords: 'arşiv geçmiş sohbet' },
      { id: 'storage', label: 'Vexa depolama alanı', keywords: 'depolama kitaplık dosya boyut' },
      { id: 'data-controls', label: 'Veri kontrolleri', keywords: 'dışa aktar sil gizlilik' },
    ],
  },
  {
    id: 'entegrasyonlar',
    title: 'Entegrasyonlar',
    items: [
      { id: 'plugins', label: 'Eklentiler', keywords: 'eklenti izin mcp bağlı hesap' },
      { id: 'passwords', label: 'Şifreler', keywords: 'şifre anahtar kimlik bilgisi' },
    ],
  },
  {
    id: 'kodlama',
    title: 'Kodlama',
    items: [
      { id: 'code-review', label: 'Kod incelemesi', keywords: 'git pr kod inceleme geliştirici' },
    ],
  },
];

export type PluginPermissionPolicy = 'always_ask' | 'read_only' | 'allow_low_risk';

export const PERMISSION_POLICY_OPTIONS: Array<{
  value: PluginPermissionPolicy;
  label: string;
  description: string;
}> = [
  {
    value: 'always_ask',
    label: 'Her zaman sor',
    description: 'Okumadan veya değişiklik yapmadan önce sor',
  },
  {
    value: 'read_only',
    label: 'Yalnızca okuma yapan araçlara izin ver',
    description: 'Sormadan oku, ancak değişiklik yapmadan önce sor',
  },
  {
    value: 'allow_low_risk',
    label: 'Düşük riskli araçlara izin ver',
    description: 'Düşük riskli araçları otomatik olarak onayla, ancak hassas araçlar reddedilebilir',
  },
];

export function filterSettingsNavGroups(
  groups: SettingsNavGroup[],
  query: string
): SettingsNavGroup[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  if (!q) return groups;

  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.label.toLocaleLowerCase('tr-TR').includes(q) ||
          item.keywords.toLocaleLowerCase('tr-TR').includes(q) ||
          group.title.toLocaleLowerCase('tr-TR').includes(q)
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export type CodeReviewProvider = 'github' | 'gitlab';
export type CodeReviewTrigger = 'pr_opened' | 'every_push' | 'smart_detection';

export interface CodeReviewRepo {
  id: string;
  name: string;
  provider: CodeReviewProvider;
  autoReviewOverride: boolean;
}

export interface CodeReviewPreferences {
  provider: CodeReviewProvider;
  autoReview: boolean;
  trigger: CodeReviewTrigger;
  thoroughReview: boolean;
}

export const DEFAULT_CODE_REVIEW_PREFS: CodeReviewPreferences = {
  provider: 'github',
  autoReview: false,
  trigger: 'pr_opened',
  thoroughReview: false,
};

export const CODE_REVIEW_PROVIDERS: Array<{ value: CodeReviewProvider; label: string }> = [
  { value: 'github', label: 'GitHub' },
  { value: 'gitlab', label: 'GitLab' },
];

export const CODE_REVIEW_TRIGGERS: Array<{ value: CodeReviewTrigger; label: string }> = [
  { value: 'pr_opened', label: 'PR açıldığında' },
  { value: 'every_push', label: 'Her push işleminde' },
  { value: 'smart_detection', label: 'Akıllı algılama (Deneysel)' },
];

export function filterCodeReviewRepos(
  repos: CodeReviewRepo[],
  provider: CodeReviewProvider,
  query: string
): CodeReviewRepo[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  return repos.filter((repo) => {
    if (repo.provider !== provider) return false;
    if (!q) return true;
    return repo.name.toLocaleLowerCase('tr-TR').includes(q);
  });
}

export type PasswordManagerChoice = 'unset' | 'vexa_passwords' | '1password';

export interface SavedCredentialMeta {
  id: string;
  site: string;
  username: string;
  source: 'vexa_passwords' | '1password';
  updatedAt: string;
}

export interface PasswordsPreferences {
  defaultManager: PasswordManagerChoice;
  onePasswordConnected: boolean;
}

export const DEFAULT_PASSWORDS_PREFS: PasswordsPreferences = {
  defaultManager: 'unset',
  onePasswordConnected: false,
};

export const PASSWORD_MANAGER_OPTIONS: Array<{
  value: Exclude<PasswordManagerChoice, 'unset'>;
  label: string;
}> = [
  { value: 'vexa_passwords', label: 'Vexa Parolalar' },
  { value: '1password', label: '1Password' },
];

export function filterSavedCredentials(
  items: SavedCredentialMeta[],
  query: string
): SavedCredentialMeta[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  if (!q) return items;
  return items.filter(
    (item) =>
      item.site.toLocaleLowerCase('tr-TR').includes(q) ||
      item.username.toLocaleLowerCase('tr-TR').includes(q)
  );
}
