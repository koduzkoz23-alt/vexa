import type { SendMessageKeyMode } from './keyboardShortcuts.ts';
import type { SettingsSectionId } from './settingsCatalog.ts';

export type SupportedUiLocale = 'tr' | 'en' | 'de' | 'fr' | 'es';

export interface SettingsUiCopy {
  locale: SupportedUiLocale;
  backToApp: string;
  searchSettings: string;
  noSettingsMatch: string;
  profileLabel: string;
  navGroups: Record<string, string>;
  navItems: Record<SettingsSectionId, string>;
  general: {
    title: string;
    subtitle: string;
    sectionGeneral: string;
    appLanguageTitle: string;
    appLanguageDesc: string;
    autoDetectLabel: string;
    languageSearchPlaceholder: string;
    clearLanguageSearch: string;
    noLanguageMatch: string;
    sendMessageTitle: string;
    sendMessageDesc: string;
    sendOptions: Record<
      SendMessageKeyMode,
      { label: string; shortLabel: string }
    >;
    higherReasoningTitle: string;
    higherReasoningDesc: string;
    sectionSync: string;
    syncIntervalTitle: string;
    syncIntervalDesc: string;
    syncIntervals: Record<0 | 5 | 15 | 30 | 60, string>;
    siteIndexTitle: string;
    siteIndexSummary: (params: {
      pageCount: number;
      postCount: number;
      lastSyncText: string;
    }) => string;
    neverSynced: string;
    syncNow: string;
  };
}

const COPY_BY_LOCALE: Record<SupportedUiLocale, SettingsUiCopy> = {
  tr: {
    locale: 'tr',
    backToApp: 'Uygulamaya geri dön',
    searchSettings: 'Arama',
    noSettingsMatch: 'Eşleşen ayar bulunamadı.',
    profileLabel: 'Profil',
    navGroups: {
      hesap: 'Hesap',
      uygulama: 'Uygulama',
      'veri-gizlilik': 'Veri ve Gizlilik',
      entegrasyonlar: 'Entegrasyonlar',
      kodlama: 'Kodlama',
    },
    navItems: {
      'security-signin': 'Güvenlik ve giriş',
      account: 'Hesap',
      'parental-controls': 'Ebeveyn denetimleri',
      'trusted-contact': 'Güvenilir kişi',
      'safety-wellbeing': 'Güvenlik ve esenlik',
      usage: 'Kullanım',
      billing: 'Faturalama',
      general: 'Genel',
      appearance: 'Görünüm',
      notifications: 'Bildirimler',
      voice: 'Ses',
      personalization: 'Kişiselleştirme',
      mascots: 'Maskotlar',
      keyboard: 'Klavye',
      'archived-chats': 'Arşivlenmiş sohbetler',
      storage: 'Vexa depolama alanı',
      'data-controls': 'Veri kontrolleri',
      plugins: 'Eklentiler',
      passwords: 'Şifreler',
      'code-review': 'Kod incelemesi',
    },
    general: {
      title: 'Genel',
      subtitle: 'Uygulama dilini ve diğer tercihlerini ayarla',
      sectionGeneral: 'Genel',
      appLanguageTitle: 'Uygulama dili',
      appLanguageDesc: 'Menülerin ve kontrollerin dilini seç',
      autoDetectLabel: 'Otomatik algıla',
      languageSearchPlaceholder: 'Dil ara',
      clearLanguageSearch: 'Dil aramasını temizle',
      noLanguageMatch: 'Eşleşen dil bulunamadı',
      sendMessageTitle: 'Mesaj gönder',
      sendMessageDesc:
        "Enter'ın ne zaman prompt göndereceğini veya yeni satır ekleyeceğini seç",
      sendOptions: {
        enter: { label: 'Enter', shortLabel: 'Enter' },
        multiline_ctrl_enter: {
          label: 'Çok satırlı promptlar için Ctrl + Enter',
          shortLabel: 'Çok satırlı için Ctrl + Enter',
        },
        ctrl_enter: {
          label: 'Her zaman Ctrl + Enter',
          shortLabel: 'Her zaman Ctrl + Enter',
        },
      },
      higherReasoningTitle: 'Daha yüksek akıl yürütme düzeyi',
      higherReasoningDesc:
        'Vexa, karmaşık bir soru sorduğunda otomatik olarak daha yüksek bir akıl yürütme düzeyi kullanabilir.',
      sectionSync: 'Site senkronizasyonu',
      syncIntervalTitle: 'Arka Plan Site Güncelleme Süresi',
      syncIntervalDesc:
        'Vexa bilgi indeksi ve ek kaynakların otomatik taranma sıklığı',
      syncIntervals: {
        0: 'Kapalı',
        5: '5 dakika',
        15: '15 dakika',
        30: '30 dakika',
        60: '60 dakika',
      },
      siteIndexTitle: 'Site İndeksi',
      siteIndexSummary: ({ pageCount, postCount, lastSyncText }) =>
        `${pageCount} sayfa · ${postCount} yazı · Son güncelleme: ${lastSyncText}`,
      neverSynced: 'Henüz senkronize edilmedi',
      syncNow: 'Şimdi Güncelle',
    },
  },
  en: {
    locale: 'en',
    backToApp: 'Back to app',
    searchSettings: 'Search',
    noSettingsMatch: 'No matching settings found.',
    profileLabel: 'Profile',
    navGroups: {
      hesap: 'Account',
      uygulama: 'App',
      'veri-gizlilik': 'Data & Privacy',
      entegrasyonlar: 'Integrations',
      kodlama: 'Coding',
    },
    navItems: {
      'security-signin': 'Security & sign-in',
      account: 'Account',
      'parental-controls': 'Parental controls',
      'trusted-contact': 'Trusted contact',
      'safety-wellbeing': 'Safety & wellbeing',
      usage: 'Usage',
      billing: 'Billing',
      general: 'General',
      appearance: 'Appearance',
      notifications: 'Notifications',
      voice: 'Voice',
      personalization: 'Personalization',
      mascots: 'Mascots',
      keyboard: 'Keyboard',
      'archived-chats': 'Archived chats',
      storage: 'Vexa storage',
      'data-controls': 'Data controls',
      plugins: 'Plugins',
      passwords: 'Passwords',
      'code-review': 'Code review',
    },
    general: {
      title: 'General',
      subtitle: 'Configure your app language and workspace preferences',
      sectionGeneral: 'General',
      appLanguageTitle: 'App language',
      appLanguageDesc: 'Choose the language for menus and controls',
      autoDetectLabel: 'Auto-detect',
      languageSearchPlaceholder: 'Search languages',
      clearLanguageSearch: 'Clear language search',
      noLanguageMatch: 'No matching language found',
      sendMessageTitle: 'Send message',
      sendMessageDesc:
        'Choose when pressing Enter sends a prompt or adds a new line',
      sendOptions: {
        enter: { label: 'Enter', shortLabel: 'Enter' },
        multiline_ctrl_enter: {
          label: 'Ctrl + Enter for multi-line prompts',
          shortLabel: 'Ctrl + Enter (multi-line)',
        },
        ctrl_enter: {
          label: 'Always Ctrl + Enter',
          shortLabel: 'Always Ctrl + Enter',
        },
      },
      higherReasoningTitle: 'Higher reasoning level',
      higherReasoningDesc:
        'Vexa can automatically apply deeper reasoning when you ask complex questions.',
      sectionSync: 'Site synchronization',
      syncIntervalTitle: 'Background site refresh interval',
      syncIntervalDesc:
        'How often Vexa knowledge index sources are automatically refreshed',
      syncIntervals: {
        0: 'Off',
        5: '5 minutes',
        15: '15 minutes',
        30: '30 minutes',
        60: '60 minutes',
      },
      siteIndexTitle: 'Site Index',
      siteIndexSummary: ({ pageCount, postCount, lastSyncText }) =>
        `${pageCount} pages · ${postCount} posts · Last updated: ${lastSyncText}`,
      neverSynced: 'Not synced yet',
      syncNow: 'Sync Now',
    },
  },
  de: {
    locale: 'de',
    backToApp: 'Zurück zur App',
    searchSettings: 'Suche',
    noSettingsMatch: 'Keine passenden Einstellungen gefunden.',
    profileLabel: 'Profil',
    navGroups: {
      hesap: 'Konto',
      uygulama: 'App',
      'veri-gizlilik': 'Daten & Datenschutz',
      entegrasyonlar: 'Integrationen',
      kodlama: 'Programmierung',
    },
    navItems: {
      'security-signin': 'Sicherheit & Anmeldung',
      account: 'Konto',
      'parental-controls': 'Kindersicherung',
      'trusted-contact': 'Vertrauensperson',
      'safety-wellbeing': 'Schutz & Wohlbefinden',
      usage: 'Nutzung',
      billing: 'Abrechnung',
      general: 'Allgemein',
      appearance: 'Erscheinungsbild',
      notifications: 'Benachrichtigungen',
      voice: 'Sprache',
      personalization: 'Personalisierung',
      mascots: 'Maskottchen',
      keyboard: 'Tastatur',
      'archived-chats': 'Archivierte Chats',
      storage: 'Vexa Speicher',
      'data-controls': 'Datenkontrollen',
      plugins: 'Erweiterungen',
      passwords: 'Passwörter',
      'code-review': 'Code-Review',
    },
    general: {
      title: 'Allgemein',
      subtitle: 'App-Sprache und weitere Einstellungen anpassen',
      sectionGeneral: 'Allgemein',
      appLanguageTitle: 'App-Sprache',
      appLanguageDesc: 'Sprache für Menüs und Steuerelemente auswählen',
      autoDetectLabel: 'Automatisch erkennen',
      languageSearchPlaceholder: 'Sprache suchen',
      clearLanguageSearch: 'Sprachsuche löschen',
      noLanguageMatch: 'Keine passende Sprache gefunden',
      sendMessageTitle: 'Nachricht senden',
      sendMessageDesc:
        'Festlegen, wann Enter einen Prompt sendet oder eine neue Zeile einfügt',
      sendOptions: {
        enter: { label: 'Enter', shortLabel: 'Enter' },
        multiline_ctrl_enter: {
          label: 'Strg + Enter für mehrzeilige Prompts',
          shortLabel: 'Strg + Enter (mehrzeilig)',
        },
        ctrl_enter: {
          label: 'Immer Strg + Enter',
          shortLabel: 'Immer Strg + Enter',
        },
      },
      higherReasoningTitle: 'Höhere Denkebene',
      higherReasoningDesc:
        'Vexa kann bei komplexen Fragen automatisch eine tiefere Analyseebene verwenden.',
      sectionSync: 'Website-Synchronisierung',
      syncIntervalTitle: 'Hintergrund-Aktualisierungsintervall',
      syncIntervalDesc:
        'Abrufintervall für den Vexa-Wissensindex',
      syncIntervals: {
        0: 'Aus',
        5: '5 Minuten',
        15: '15 Minuten',
        30: '30 Minuten',
        60: '60 Minuten',
      },
      siteIndexTitle: 'Website-Index',
      siteIndexSummary: ({ pageCount, postCount, lastSyncText }) =>
        `${pageCount} Seiten · ${postCount} Beiträge · Zuletzt aktualisiert: ${lastSyncText}`,
      neverSynced: 'Noch nicht synchronisiert',
      syncNow: 'Jetzt aktualisieren',
    },
  },
  fr: {
    locale: 'fr',
    backToApp: "Retour à l'application",
    searchSettings: 'Rechercher',
    noSettingsMatch: 'Aucun paramètre correspondant.',
    profileLabel: 'Profil',
    navGroups: {
      hesap: 'Compte',
      uygulama: 'Application',
      'veri-gizlilik': 'Données et confidentialité',
      entegrasyonlar: 'Intégrations',
      kodlama: 'Développement',
    },
    navItems: {
      'security-signin': 'Sécurité et connexion',
      account: 'Compte',
      'parental-controls': 'Contrôle parental',
      'trusted-contact': 'Contact de confiance',
      'safety-wellbeing': 'Sécurité et bien-être',
      usage: 'Utilisation',
      billing: 'Facturation',
      general: 'Général',
      appearance: 'Apparence',
      notifications: 'Notifications',
      voice: 'Voix',
      personalization: 'Personnalisation',
      mascots: 'Mascottes',
      keyboard: 'Clavier',
      'archived-chats': 'Discussions archivées',
      storage: 'Stockage Vexa',
      'data-controls': 'Contrôles des données',
      plugins: 'Extensions',
      passwords: 'Mots de passe',
      'code-review': 'Revue de code',
    },
    general: {
      title: 'Général',
      subtitle: "Configurez la langue de l'application et vos préférences",
      sectionGeneral: 'Général',
      appLanguageTitle: "Langue de l'application",
      appLanguageDesc: 'Choisissez la langue des menus et des commandes',
      autoDetectLabel: 'Détection automatique',
      languageSearchPlaceholder: 'Rechercher une langue',
      clearLanguageSearch: 'Effacer la recherche de langue',
      noLanguageMatch: 'Aucune langue correspondante',
      sendMessageTitle: 'Envoyer le message',
      sendMessageDesc:
        'Choisissez quand Entrée envoie une requête ou ajoute un saut de ligne',
      sendOptions: {
        enter: { label: 'Entrée', shortLabel: 'Entrée' },
        multiline_ctrl_enter: {
          label: 'Ctrl + Entrée pour les requêtes multilignes',
          shortLabel: 'Ctrl + Entrée (multiligne)',
        },
        ctrl_enter: {
          label: 'Toujours Ctrl + Entrée',
          shortLabel: 'Toujours Ctrl + Entrée',
        },
      },
      higherReasoningTitle: 'Niveau de raisonnement avancé',
      higherReasoningDesc:
        'Vexa peut utiliser automatiquement un raisonnement approfondi pour les questions complexes.',
      sectionSync: 'Synchronisation du site',
      syncIntervalTitle: "Intervalle d'actualisation en arrière-plan",
      syncIntervalDesc:
        'Fréquence d’indexation automatique de la base de connaissances Vexa',
      syncIntervals: {
        0: 'Désactivé',
        5: '5 minutes',
        15: '15 minutes',
        30: '30 minutes',
        60: '60 minutes',
      },
      siteIndexTitle: 'Index du site',
      siteIndexSummary: ({ pageCount, postCount, lastSyncText }) =>
        `${pageCount} pages · ${postCount} articles · Dernière mise à jour : ${lastSyncText}`,
      neverSynced: 'Pas encore synchronisé',
      syncNow: 'Actualiser',
    },
  },
  es: {
    locale: 'es',
    backToApp: 'Volver a la aplicación',
    searchSettings: 'Buscar',
    noSettingsMatch: 'No se encontraron ajustes coincidentes.',
    profileLabel: 'Perfil',
    navGroups: {
      hesap: 'Cuenta',
      uygulama: 'Aplicación',
      'veri-gizlilik': 'Datos y privacidad',
      entegrasyonlar: 'Integraciones',
      kodlama: 'Programación',
    },
    navItems: {
      'security-signin': 'Seguridad e inicio de sesión',
      account: 'Cuenta',
      'parental-controls': 'Controles parentales',
      'trusted-contact': 'Contacto de confianza',
      'safety-wellbeing': 'Seguridad y bienestar',
      usage: 'Uso',
      billing: 'Facturación',
      general: 'General',
      appearance: 'Apariencia',
      notifications: 'Notificaciones',
      voice: 'Voz',
      personalization: 'Personalización',
      mascots: 'Mascotas',
      keyboard: 'Teclado',
      'archived-chats': 'Chats archivados',
      storage: 'Almacenamiento de Vexa',
      'data-controls': 'Controles de datos',
      plugins: 'Complementos',
      passwords: 'Contraseñas',
      'code-review': 'Revisión de código',
    },
    general: {
      title: 'General',
      subtitle: 'Configura el idioma de la aplicación y tus preferencias',
      sectionGeneral: 'General',
      appLanguageTitle: 'Idioma de la aplicación',
      appLanguageDesc: 'Elige el idioma de los menús y controles',
      autoDetectLabel: 'Detección automática',
      languageSearchPlaceholder: 'Buscar idioma',
      clearLanguageSearch: 'Limpiar búsqueda de idioma',
      noLanguageMatch: 'No se encontraron idiomas',
      sendMessageTitle: 'Enviar mensaje',
      sendMessageDesc:
        'Elige cuándo Enter envía una consulta o inserta una nueva línea',
      sendOptions: {
        enter: { label: 'Enter', shortLabel: 'Enter' },
        multiline_ctrl_enter: {
          label: 'Ctrl + Enter para mensajes multilínea',
          shortLabel: 'Ctrl + Enter (multilínea)',
        },
        ctrl_enter: {
          label: 'Siempre Ctrl + Enter',
          shortLabel: 'Siempre Ctrl + Enter',
        },
      },
      higherReasoningTitle: 'Mayor nivel de razonamiento',
      higherReasoningDesc:
        'Vexa puede aplicar automáticamente un razonamiento más profundo ante preguntas complejas.',
      sectionSync: 'Sincronización del sitio',
      syncIntervalTitle: 'Intervalo de actualización en segundo plano',
      syncIntervalDesc:
        'Frecuencia de indexación automática de la base de conocimiento de Vexa',
      syncIntervals: {
        0: 'Desactivado',
        5: '5 minutos',
        15: '15 minutos',
        30: '30 minutos',
        60: '60 minutos',
      },
      siteIndexTitle: 'Índice del sitio',
      siteIndexSummary: ({ pageCount, postCount, lastSyncText }) =>
        `${pageCount} páginas · ${postCount} artículos · Última actualización: ${lastSyncText}`,
      neverSynced: 'Aún no sincronizado',
      syncNow: 'Actualizar ahora',
    },
  },
};

export function resolveUiLocale(appLanguage: string): SupportedUiLocale {
  if (!appLanguage || appLanguage === 'auto') {
    return 'tr';
  }
  const primary = appLanguage.trim().toLowerCase().split(/[-_]/)[0];

  if (primary === 'en' || primary === 'de' || primary === 'fr' || primary === 'es' || primary === 'tr') {
    return primary;
  }
  return 'tr';
}

export function getSettingsUiCopy(appLanguage: string): SettingsUiCopy {
  const locale = resolveUiLocale(appLanguage);
  return COPY_BY_LOCALE[locale];
}
