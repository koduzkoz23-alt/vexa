export type DiscoveryVisualVariant = 'olive-market' | 'thermal-spa' | 'wakeboard-lake';

export interface MapDiscoveryIdea {
  id: string;
  title: string;
  category: string;
  searchQuery: string;
  imageSrc?: string;
  visualVariant?: DiscoveryVisualVariant;
}

export interface DiscoveredPlace {
  id: string;
  displayName: string;
  rating?: number;
  userRatingCount?: number;
  categoryLabel: string;
  formattedAddress?: string;
  location: {
    lat: number;
    lng: number;
  };
  isOpenNow?: boolean;
  photoUri?: string;
  googleMapsUri?: string;
}

export const DEFAULT_DISCOVERY_CENTER = {
  lat: 40.1885,
  lng: 29.061,
};

export const MAP_QUICK_FILTERS: Array<{
  id: string;
  label: string;
  query: string;
}> = [
  { id: 'nearby', label: 'Yakındakiler', query: '' },
  { id: 'coffee', label: 'Kahve & Kafe', query: 'kafe kahve' },
  { id: 'food', label: 'Restoranlar', query: 'restoran yöresel yemek' },
  { id: 'culture', label: 'Müzeler & Tarih', query: 'müze tarihi mekan' },
  { id: 'nature', label: 'Park & Doğa', query: 'botanik park yürüyüş alanı' },
];

export const MAP_DISCOVERY_IDEAS: MapDiscoveryIdea[] = [
  {
    id: 'vintage-auto-museum',
    title: 'Tarihi araçlar müzesini ziyaret edin',
    category: 'Kültür & Müze',
    searchQuery: 'tarihi otomobil ve ulaşım müzesi',
    imageSrc: '/src/assets/images/vintage_auto_museum_1797433757167.jpg',
  },
  {
    id: 'mosque-calligraphy',
    title: 'Cami hat sanatını ve ahşap işçiliğini hayranlıkla izleyin',
    category: 'Tarih & Mimari',
    searchQuery: 'tarihi ulu cami hat sanatı',
    imageSrc: '/src/assets/images/mosque_calligraphy_woodwork_1797433756156.jpg',
  },
  {
    id: 'inegol-kofte',
    title: 'Izgara İnegöl usulü köftenin tadını çıkarın',
    category: 'Gastronomi',
    searchQuery: 'köfteci ızgara restoran',
    imageSrc: '/src/assets/images/inegol_kofte_grill_1797433758597.jpg',
  },
  {
    id: 'charcoal-mangal',
    title: 'Mangalın etrafında toplanın',
    category: 'Akşam Yemeği',
    searchQuery: 'ocakbaşı mangal et restoranı',
    imageSrc: '/src/assets/images/charcoal_mangal_bbq_1797433756477.jpg',
  },
  {
    id: 'botanical-gardens',
    title: 'Botanik bahçelerinde dolaşın',
    category: 'Doğa & Park',
    searchQuery: 'botanik bahçe park gölet',
    imageSrc: '/src/assets/images/botanical_garden_lake_1797433757940.jpg',
  },
  {
    id: 'bone-broth-soup',
    title: 'Tuzlu et sularıyla içinizi ısıtın',
    category: 'Yerel Lezzet',
    searchQuery: 'paça çorbacısı geleneksel çorba',
    imageSrc: '/src/assets/images/traditional_bone_soup_1797433757998.jpg',
  },
  {
    id: 'regional-olives',
    title: 'Yöresel zeytin ve zeytinyağı satın alın',
    category: 'Yerel Pazar',
    searchQuery: 'yöresel zeytin zeytinyağı şarküteri',
    imageSrc: '/src/assets/images/regional_olives_market_1797512690253.jpg',
    visualVariant: 'olive-market',
  },
  {
    id: 'thermal-spa',
    title: 'Termal otelde spa rezervasyonu yapın',
    category: 'Termal & Spa',
    searchQuery: 'termal otel hamam spa',
    imageSrc: '/src/assets/images/thermal_hamam_spa_1797512690976.jpg',
    visualVariant: 'thermal-spa',
  },
  {
    id: 'cable-wakeboard',
    title: 'Kablolu wakeboard eğitimi rezervasyonu yapın',
    category: 'Açık Hava & Spor',
    searchQuery: 'wakeboard su sporları gölet tesis',
    imageSrc: '/src/assets/images/cable_wakeboard_lake_1797512690911.jpg',
    visualVariant: 'wakeboard-lake',
  },
];

export function formatRatingTr(rating: number | undefined): string | null {
  if (typeof rating !== 'number' || !Number.isFinite(rating) || rating <= 0) {
    return null;
  }
  return rating.toFixed(1).replace('.', ',');
}

export function isQuotaOrRateLimitError(err: unknown): boolean {
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : JSON.stringify(err ?? '');
  const upper = message.toUpperCase();
  return (
    upper.includes('429') ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('OVER_QUERY_LIMIT') ||
    upper.includes('OVERQUOTAMAPERROR') ||
    upper.includes('QUOTAEXCEEDEDERROR')
  );
}

export function normalizeGooglePlaceResult(raw: unknown): DiscoveredPlace | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as {
    id?: string;
    displayName?: string | { text?: string };
    rating?: number;
    userRatingCount?: number;
    primaryTypeDisplayName?: string | { text?: string };
    types?: string[];
    formattedAddress?: string;
    location?: { lat?: (() => number) | number; lng?: (() => number) | number };
    regularOpeningHours?: { openNow?: boolean };
    businessStatus?: string;
    photos?: Array<{ getURI?: (opts?: { maxWidth?: number; maxHeight?: number }) => string }>;
    googleMapsURI?: string;
  };

  if (!p.id || !p.location) return null;

  const lat =
    typeof p.location.lat === 'function' ? p.location.lat() : Number(p.location.lat);
  const lng =
    typeof p.location.lng === 'function' ? p.location.lng() : Number(p.location.lng);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  const displayName =
    typeof p.displayName === 'string'
      ? p.displayName.trim()
      : typeof p.displayName?.text === 'string'
        ? p.displayName.text.trim()
        : '';

  if (!displayName) return null;

  const primaryType =
    typeof p.primaryTypeDisplayName === 'string'
      ? p.primaryTypeDisplayName.trim()
      : typeof p.primaryTypeDisplayName?.text === 'string'
        ? p.primaryTypeDisplayName.text.trim()
        : '';

  const categoryLabel =
    primaryType ||
    (Array.isArray(p.types) && p.types[0]
      ? p.types[0].replace(/_/g, ' ')
      : 'Mekân');

  let photoUri: string | undefined;
  const firstPhoto = Array.isArray(p.photos) ? p.photos[0] : undefined;
  if (firstPhoto && typeof firstPhoto.getURI === 'function') {
    try {
      const uri = firstPhoto.getURI({ maxWidth: 240 });
      if (typeof uri === 'string' && uri.trim().length > 0) {
        photoUri = uri;
      }
    } catch {
      photoUri = undefined;
    }
  }

  const isOpenNow =
    typeof p.regularOpeningHours?.openNow === 'boolean'
      ? p.regularOpeningHours.openNow
      : p.businessStatus === 'CLOSED_PERMANENTLY' ||
          p.businessStatus === 'CLOSED_TEMPORARILY'
        ? false
        : undefined;

  return {
    id: String(p.id),
    displayName,
    rating: typeof p.rating === 'number' && Number.isFinite(p.rating) ? p.rating : undefined,
    userRatingCount:
      typeof p.userRatingCount === 'number' && Number.isFinite(p.userRatingCount)
        ? p.userRatingCount
        : undefined,
    categoryLabel,
    formattedAddress:
      typeof p.formattedAddress === 'string' ? p.formattedAddress : undefined,
    location: { lat, lng },
    isOpenNow,
    photoUri,
    googleMapsUri:
      typeof p.googleMapsURI === 'string' ? p.googleMapsURI : undefined,
  };
}
