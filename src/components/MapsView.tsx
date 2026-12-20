import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  CollisionBehavior,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowUp,
  Compass,
  Droplets,
  ExternalLink,
  Loader2,
  MapPin,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  PanelLeft,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Star,
  TreePine,
  Waves,
  X,
} from 'lucide-react';
import {
  DEFAULT_DISCOVERY_CENTER,
  MAP_DISCOVERY_IDEAS,
  MAP_QUICK_FILTERS,
  formatRatingTr,
  isQuotaOrRateLimitError,
  normalizeGooglePlaceResult,
  type DiscoveredPlace,
  type DiscoveryVisualVariant,
  type MapDiscoveryIdea,
} from '../lib/mapsDiscovery.ts';
import type { ThinkingMode } from '../types/chat.ts';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';

interface MapsViewProps {
  thinkingMode: ThinkingMode;
  isSidebarCollapsedDesktop: boolean;
  onToggleThinkingMode: () => void;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onOpenUpgrade: () => void;
  onAskInChat: (prompt: string) => void;
}

const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];
const LOCATION_BANNER_DISMISSED_KEY = 'vexa_maps_loc_dismissed_v1';

interface SpeechRecognitionAlternativeLike {
  transcript?: string;
}

interface SpeechRecognitionResultLike {
  0?: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results?: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor():
  | (new () => SpeechRecognitionLike)
  | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface MapsPlacesControllerProps {
  centerLat: number;
  centerLng: number;
  submittedQuery: string;
  cameraNonce: number;
  selectedPlaceId: string | null;
  places: DiscoveredPlace[];
  onPlacesLoaded: (nextPlaces: DiscoveredPlace[]) => void;
  onLoadingChange: (loading: boolean) => void;
  onErrorChange: (message: string | null) => void;
  onSelectPlace: (placeId: string) => void;
}

function MapsPlacesController({
  centerLat,
  centerLng,
  submittedQuery,
  cameraNonce,
  selectedPlaceId,
  places,
  onPlacesLoaded,
  onLoadingChange,
  onErrorChange,
  onSelectPlace,
}: MapsPlacesControllerProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const onPlacesLoadedRef = useRef(onPlacesLoaded);
  onPlacesLoadedRef.current = onPlacesLoaded;
  const onLoadingChangeRef = useRef(onLoadingChange);
  onLoadingChangeRef.current = onLoadingChange;
  const onErrorChangeRef = useRef(onErrorChange);
  onErrorChangeRef.current = onErrorChange;

  const trimmedQuery = submittedQuery.trim();
  const requestKey = `${centerLat.toFixed(4)},${centerLng.toFixed(4)}:${trimmedQuery}`;

  useEffect(() => {
    if (!map) return;
    if (cameraNonce === 0) return;
    map.panTo({ lat: centerLat, lng: centerLng });
    if ((map.getZoom() ?? 12) < 12) {
      map.setZoom(12);
    }
  }, [map, centerLat, centerLng, cameraNonce]);

  useEffect(() => {
    if (!placesLib?.Place) return;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;

    if (inFlightRef.current && inFlightRef.current.key === requestKey) {
      return () => {
        cancelled = true;
      };
    }

    const runSearch = async () => {
      onLoadingChangeRef.current(true);
      onErrorChangeRef.current(null);

      try {
        const fields = [
          'id',
          'displayName',
          'location',
          'rating',
          'userRatingCount',
          'primaryTypeDisplayName',
          'types',
          'formattedAddress',
          'regularOpeningHours',
          'utcOffsetMinutes',
          'businessStatus',
          'photos',
          'googleMapsURI',
        ];

        const response = trimmedQuery
          ? await placesLib.Place.searchByText({
              textQuery: trimmedQuery,
              fields,
              locationBias: {
                center: { lat: centerLat, lng: centerLng },
                radius: 18000,
              },
              language: 'tr',
              maxResultCount: 10,
              internalUsageAttributionIds: ATTRIBUTION_IDS,
            })
          : await placesLib.Place.searchNearby({
              fields,
              locationRestriction: {
                center: { lat: centerLat, lng: centerLng },
                radius: 15000,
              },
              includedPrimaryTypes: [
                'restaurant',
                'cafe',
                'coffee_shop',
                'museum',
                'park',
                'tourist_attraction',
              ],
              maxResultCount: 8,
              language: 'tr',
              internalUsageAttributionIds: ATTRIBUTION_IDS,
            });

        const rawList = Array.isArray(response?.places) ? response.places : [];

        const normalized: DiscoveredPlace[] = [];
        for (const rawPlace of rawList) {
          const item = normalizeGooglePlaceResult(rawPlace);
          if (!item) continue;

          if (item.isOpenNow === undefined && typeof rawPlace.isOpen === 'function') {
            try {
              const openState = await rawPlace.isOpen();
              if (typeof openState === 'boolean') {
                item.isOpenNow = openState;
              }
            } catch {
              // Ignore missing hours calculation
            }
          }
          normalized.push(item);
        }

        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          onPlacesLoadedRef.current(normalized);
          if (map && normalized.length > 0 && trimmedQuery) {
            map.panTo(normalized[0].location);
          }
        }
      } catch (err) {
        if (isQuotaOrRateLimitError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          onErrorChangeRef.current(
            'Yakındaki mekân verileri şu anda yüklenemedi. Farklı bir arama deneyebilir veya sohbete geçebilirsiniz.'
          );
        }
      } finally {
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        if (!cancelled) {
          onLoadingChangeRef.current(false);
        }
      }
    };

    const promise = runSearch();
    inFlightRef.current = { key: requestKey, promise };

    return () => {
      cancelled = true;
    };
  }, [placesLib, map, requestKey, centerLat, centerLng, trimmedQuery]);

  return (
    <>
      {places.map((place) => {
        const isSelected = place.id === selectedPlaceId;
        const ratingLabel = formatRatingTr(place.rating);
        return (
          <AdvancedMarker
            key={place.id}
            position={place.location}
            zIndex={isSelected ? 40 : 10}
            collisionBehavior={
              isSelected
                ? CollisionBehavior.REQUIRED_AND_HIDES_OPTIONAL
                : CollisionBehavior.OPTIONAL_AND_HIDES_LOWER_PRIORITY
            }
            title={place.displayName}
            onClick={() => {
              onSelectPlace(place.id);
              if (map) {
                map.panTo(place.location);
              }
            }}
          >
            <div
              className={`group flex flex-col items-center cursor-pointer transition-transform duration-150 ${
                isSelected ? 'scale-110' : 'hover:scale-105'
              }`}
            >
              <div
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold shadow-[0_6px_16px_rgba(0,0,0,0.6)] border transition-colors ${
                  isSelected
                    ? 'bg-white text-black border-white'
                    : 'bg-[#111216]/95 text-white border-white/25 hover:border-white/50'
                }`}
              >
                <Star
                  className={`h-3 w-3 ${
                    isSelected ? 'fill-black text-black' : 'fill-amber-400 text-amber-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{ratingLabel ?? 'Mekân'}</span>
              </div>
              <span
                className={`mt-0.5 max-w-[130px] truncate rounded bg-black/75 px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-100 shadow ${
                  isSelected ? 'ring-1 ring-white/40' : 'opacity-90'
                }`}
              >
                {place.displayName}
              </span>
            </div>
          </AdvancedMarker>
        );
      })}
    </>
  );
}

function DiscoveryCardFallbackArt({
  variant,
}: {
  variant?: DiscoveryVisualVariant;
}) {
  if (variant === 'olive-market') {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,#4d7c0f_0%,#1a2e05_55%,#090d04_100%)]">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#bef264_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="absolute right-5 top-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-lime-300/20 bg-lime-400/10 text-lime-200 backdrop-blur-sm">
          <TreePine className="h-7 w-7" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (variant === 'thermal-spa') {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,#e7e5e4_0%,#78716c_42%,#1c1917_100%)]">
        <div className="absolute inset-x-0 top-6 flex justify-center gap-3 opacity-35">
          <div className="h-24 w-24 rounded-full border border-white/40" />
          <div className="h-24 w-24 rounded-full border border-white/25" />
        </div>
        <div className="absolute right-5 top-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-100/25 bg-black/25 text-amber-100 backdrop-blur-sm">
          <Droplets className="h-7 w-7" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,#0e7490_0%,#0f172a_62%,#05070d_100%)]">
      <div className="absolute right-5 top-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/10 text-cyan-200 backdrop-blur-sm">
        <Waves className="h-7 w-7" aria-hidden="true" />
      </div>
    </div>
  );
}

function DiscoveryCardMedia({ idea }: { idea: MapDiscoveryIdea }) {
  const [imgError, setImgError] = useState(false);

  if (!idea.imageSrc || imgError) {
    return <DiscoveryCardFallbackArt variant={idea.visualVariant} />;
  }

  return (
    <img
      src={idea.imageSrc}
      alt={idea.title}
      loading="lazy"
      onError={() => setImgError(true)}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}

function PlaceThumb({ photoUri, name }: { photoUri?: string; name: string }) {
  const [failed, setFailed] = useState(false);

  if (!photoUri || failed) {
    return <MapPin className="h-5 w-5 text-zinc-400" aria-hidden="true" />;
  }

  return (
    <img
      src={photoUri}
      alt={name}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function MapsView({
  thinkingMode,
  isSidebarCollapsedDesktop,
  onToggleThinkingMode,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onOpenUpgrade,
  onAskInChat,
}: MapsViewProps) {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';
  const hasApiKey = mapsApiKey.trim().length > 0;

  const [queryDraft, setQueryDraft] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [center, setCenter] = useState(DEFAULT_DISCOVERY_CENTER);
  const [cameraNonce, setCameraNonce] = useState(0);
  const [places, setPlaces] = useState<DiscoveredPlace[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [hasExplicitPlaceSelection, setHasExplicitPlaceSelection] = useState(false);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [showFiltersBar, setShowFiltersBar] = useState(false);

  const [isLocationBannerDismissed, setIsLocationBannerDismissed] = useState(() => {
    try {
      return localStorage.getItem(LOCATION_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isLocating, setIsLocating] = useState(false);
  const [locationActive, setLocationActive] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null);
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  const mapSectionRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const selectedPlace =
    places.find((item) => item.id === selectedPlaceId) ?? places[0] ?? null;

  const handleSubmitQuery = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = queryDraft.trim();
    setSubmittedQuery(cleaned);
    setSelectedPlaceId(null);
    setHasExplicitPlaceSelection(false);
    setCameraNonce((prev) => prev + 1);
  };

  const handleSelectDiscoveryIdea = (idea: MapDiscoveryIdea) => {
    setQueryDraft(idea.searchQuery);
    setSubmittedQuery(idea.searchQuery);
    setSelectedPlaceId(null);
    setHasExplicitPlaceSelection(false);
    setCameraNonce((prev) => prev + 1);
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSelectQuickFilter = (query: string) => {
    setQueryDraft(query);
    setSubmittedQuery(query);
    setSelectedPlaceId(null);
    setHasExplicitPlaceSelection(false);
    setShowFiltersBar(false);
    setCameraNonce((prev) => prev + 1);
  };

  const handleShareLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationFeedback('Tarayıcınız konum paylaşımını desteklemiyor.');
      return;
    }
    setIsLocating(true);
    setLocationFeedback(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setCameraNonce((prev) => prev + 1);
        setLocationActive(true);
        setIsLocating(false);
        setIsLocationBannerDismissed(true);
        try {
          localStorage.setItem(LOCATION_BANNER_DISMISSED_KEY, '1');
        } catch {
          // Ignore
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationFeedback(
            'Konum izni reddedildi. Tarayıcı ayarlarından konum erişimine izin vererek yakındaki yerleri görebilirsiniz.'
          );
        } else {
          setLocationFeedback('Konum bilgisi alınamadı, varsayılan keşif alanı gösteriliyor.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleDismissLocationBanner = () => {
    setIsLocationBannerDismissed(true);
    try {
      localStorage.setItem(LOCATION_BANNER_DISMISSED_KEY, '1');
    } catch {
      // Ignore
    }
  };

  const handleToggleVoice = () => {
    if (isListeningVoice) {
      recognitionRef.current?.stop();
      setIsListeningVoice(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setLocationFeedback('Sesli arama bu tarayıcıda desteklenmiyor.');
      return;
    }
    const rec = new Ctor();
    rec.lang = 'tr-TR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim() ?? '';
      if (transcript) {
        setQueryDraft(transcript);
        setSubmittedQuery(transcript);
        setCameraNonce((prev) => prev + 1);
      }
    };
    rec.onerror = () => setIsListeningVoice(false);
    rec.onend = () => setIsListeningVoice(false);
    recognitionRef.current = rec;
    setIsListeningVoice(true);
    rec.start();
  };

  const handleAskPlaceInChat = (place?: DiscoveredPlace | null) => {
    if (place) {
      const ratingPart = formatRatingTr(place.rating);
      const summary = [
        `"${place.displayName}" (${place.categoryLabel}`,
        ratingPart ? `puanı ${ratingPart}` : null,
        place.formattedAddress ? `konum: ${place.formattedAddress}` : null,
      ]
        .filter(Boolean)
        .join(', ');
      onAskInChat(
        `${summary}) hakkında detaylı bilgi verir misin? Ulaşım, öne çıkan özellikler ve yakın çevresinde yapılabilecekler nelerdir?`
      );
      return;
    }
    const topic = queryDraft.trim() || submittedQuery.trim() || 'yakınımdaki popüler mekânlar';
    onAskInChat(
      `"${topic}" için Vexa yerel keşif rehberi ve ziyaret önerileri hazırlar mısın?`
    );
  };

  return (
    <div className="flex flex-1 flex-col h-full overflow-hidden bg-black text-[#ECECEC]">
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Menüyü aç"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {isSidebarCollapsedDesktop && (
            <button
              type="button"
              onClick={onToggleDesktopSidebar}
              aria-label="Kenar çubuğunu aç"
              className="hidden lg:flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <PanelLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ProlexLaunchButton variant="header" />
          <KaliLaunchButton variant="header" />
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium text-indigo-300 hover:bg-white/[0.06] hover:text-indigo-200 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Yükselt</span>
          </button>
        </div>
      </header>

      {/* Scrollable Main Container */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 pb-16">
        <div className="mx-auto w-full max-w-[760px] space-y-5">
          <h1 className="font-display text-[24px] font-semibold tracking-tight text-white">
            Haritalar
          </h1>

          {/* Search / Ask Composer Box */}
          <form
            onSubmit={handleSubmitQuery}
            className="rounded-[24px] border border-white/[0.08] bg-[#212124] px-4 pt-3.5 pb-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] focus-within:border-white/20 transition-colors"
          >
            <input
              type="text"
              value={queryDraft}
              onChange={(e) => setQueryDraft(e.target.value)}
              placeholder="Yakınlarda neler olduğunu Vexa'ya sor"
              aria-label="Yakınlarda neler olduğunu Vexa'ya sor"
              className="w-full bg-transparent text-[14.5px] text-white placeholder:text-zinc-400 focus:outline-none pb-4"
            />

            {showFiltersBar && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2.5">
                {MAP_QUICK_FILTERS.map((filter) => {
                  const isActive = submittedQuery === filter.query;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => handleSelectQuickFilter(filter.query)}
                      className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        isActive
                          ? 'bg-white text-black'
                          : 'bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowFiltersBar((prev) => !prev)}
                  aria-label="Kategori filtrelerini göster"
                  aria-expanded={showFiltersBar}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                >
                  <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
                {submittedQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setQueryDraft('');
                      setSubmittedQuery('');
                      setSelectedPlaceId(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-2.5 py-1 text-[12px] text-zinc-200 hover:bg-white/[0.14] transition-colors"
                  >
                    <span className="max-w-[160px] truncate">{submittedQuery}</span>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleThinkingMode}
                  aria-pressed={thinkingMode === 'deep'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                    thinkingMode === 'deep'
                      ? 'bg-sky-500/15 text-sky-300'
                      : 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Düşünme</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAskPlaceInChat(null)}
                  title="Sohbette Vexa'ya sor"
                  aria-label="Sohbette Vexa'ya sor"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleVoice}
                  aria-label={isListeningVoice ? 'Sesli aramayı durdur' : 'Sesle ara'}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                    isListeningVoice
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {isListeningVoice ? (
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Mic className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="submit"
                  aria-label="Haritada ara"
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                    queryDraft.trim()
                      ? 'bg-white text-black hover:bg-zinc-200'
                      : 'bg-[#2b4d8c] text-white/90 hover:bg-[#355ca6]'
                  }`}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>

          {/* Location Opt-in Banner */}
          {!isLocationBannerDismissed && (
            <section
              aria-label="Konum izni önerisi"
              className="rounded-2xl border border-white/[0.1] bg-[#09090b] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h2 className="text-[13.5px] font-semibold text-white">
                  Vexa&apos;de daha iyi mekân önerileri al
                </h2>
                <p className="text-[13px] leading-relaxed text-zinc-400">
                  Mekân önerileri, yerel haberler ve hava durumu gibi çevrenle ilgili
                  konularda Vexa&apos;den yardım istemek için konumunu paylaş.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleShareLocation}
                  disabled={isLocating}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black hover:bg-zinc-200 disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {isLocating && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>Konumunu paylaş</span>
                </button>
                <button
                  type="button"
                  onClick={handleDismissLocationBanner}
                  className="rounded-full px-3 py-1.5 text-[13px] font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors whitespace-nowrap"
                >
                  Daha sonra
                </button>
              </div>
            </section>
          )}

          {locationFeedback && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.1] bg-[#141418] px-4 py-2.5 text-[12.5px] text-zinc-300">
              <span>{locationFeedback}</span>
              <button
                type="button"
                onClick={() => setLocationFeedback(null)}
                aria-label="Bilgiyi kapat"
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Interactive Google Map + Bottom Places Carousel */}
          <div
            ref={mapSectionRef}
            className="relative h-[420px] sm:h-[450px] w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#121318]"
          >
            {hasApiKey ? (
              <APIProvider apiKey={mapsApiKey} language="tr" region="TR">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  colorScheme="DARK"
                  defaultCenter={DEFAULT_DISCOVERY_CENTER}
                  defaultZoom={11}
                  gestureHandling="greedy"
                  mapTypeControl={false}
                  streetViewControl={false}
                  fullscreenControl={false}
                  internalUsageAttributionIds={ATTRIBUTION_IDS}
                  className="h-full w-full"
                >
                  <MapsPlacesController
                    centerLat={center.lat}
                    centerLng={center.lng}
                    submittedQuery={submittedQuery}
                    cameraNonce={cameraNonce}
                    selectedPlaceId={selectedPlaceId}
                    places={places}
                    onPlacesLoaded={(loaded) => {
                      setPlaces(loaded);
                      if (loaded.length > 0) {
                        setSelectedPlaceId(loaded[0].id);
                      } else {
                        setSelectedPlaceId(null);
                      }
                    }}
                    onLoadingChange={setIsLoadingPlaces}
                    onErrorChange={setPlacesError}
                    onSelectPlace={(id) => {
                      setSelectedPlaceId(id);
                      setHasExplicitPlaceSelection(true);
                    }}
                  />
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                <Compass className="h-8 w-8 text-zinc-400" aria-hidden="true" />
                <p className="text-sm font-medium text-white">
                  Google Haritalar anahtarı yapılandırılmadı
                </p>
                <p className="max-w-md text-xs text-zinc-400">
                  Etkileşimli haritayı görüntülemek için `VITE_GOOGLE_MAPS_API_KEY` ortam
                  değişkenini tanımlayın.
                </p>
              </div>
            )}

            {/* Top-left subtle status badge */}
            <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2">
              {isLoadingPlaces && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-3 py-1 text-[12px] text-zinc-200 backdrop-blur-md">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" aria-hidden="true" />
                  <span>Mekânlar yükleniyor...</span>
                </div>
              )}
              {locationActive && !isLoadingPlaces && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-black/75 px-3 py-1 text-[11.5px] text-emerald-300 backdrop-blur-md">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>Konumunuz aktif</span>
                </div>
              )}
            </div>

            {placesError && (
              <div className="absolute top-3 right-3 z-10 max-w-xs rounded-xl border border-amber-500/30 bg-black/85 px-3 py-2 text-[12px] text-amber-200 backdrop-blur-md">
                {placesError}
              </div>
            )}

            {/* Bottom Place Cards Carousel Overlay */}
            {places.length > 0 && (
              <div className="absolute inset-x-0 bottom-7 z-10 flex gap-2.5 overflow-x-auto px-3 pb-0.5">
                {places.map((place) => {
                  const isSelected = place.id === selectedPlace?.id;
                  const ratingLabel = formatRatingTr(place.rating);
                  return (
                    <div
                      key={place.id}
                      onClick={() => {
                        setSelectedPlaceId(place.id);
                        setHasExplicitPlaceSelection(true);
                        setCenter(place.location);
                        setCameraNonce((prev) => prev + 1);
                      }}
                      className={`flex w-[268px] shrink-0 cursor-pointer items-center gap-2.5 rounded-xl border p-2 backdrop-blur-md transition-all ${
                        isSelected
                          ? 'border-white/40 bg-[#141418]/95 shadow-[0_8px_24px_rgba(0,0,0,0.65)]'
                          : 'border-white/15 bg-[#0f1014]/90 hover:border-white/30'
                      }`}
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-800">
                        <PlaceThumb photoUri={place.photoUri} name={place.displayName} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-white">
                          {place.displayName}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-zinc-300">
                          {ratingLabel && (
                            <>
                              <Star
                                className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400"
                                aria-hidden="true"
                              />
                              <span>{ratingLabel}</span>
                              <span>•</span>
                            </>
                          )}
                          <span className="truncate">{place.categoryLabel}</span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2 text-[11.5px]">
                          {place.isOpenNow === true ? (
                            <span className="font-medium text-emerald-400">Açık</span>
                          ) : place.isOpenNow === false ? (
                            <span className="font-medium text-rose-400">Kapalı</span>
                          ) : (
                            <span className="truncate text-zinc-400">Detaylar için seçin</span>
                          )}

                          {place.googleMapsUri && (
                            <a
                              href={place.googleMapsUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${place.displayName} Google Haritalar'da aç`}
                              className="inline-flex items-center gap-0.5 text-zinc-400 hover:text-white"
                            >
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Place Quick Action Strip (shown when user selects a place) */}
          {hasExplicitPlaceSelection && selectedPlace && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#121216] px-4 py-2.5">
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-medium text-white">
                  {selectedPlace.displayName}
                </div>
                <div className="truncate text-[12px] text-zinc-400">
                  {selectedPlace.formattedAddress || selectedPlace.categoryLabel}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {selectedPlace.googleMapsUri && (
                  <a
                    href={selectedPlace.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                  >
                    <span>Haritada Aç</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleAskPlaceInChat(selectedPlace)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12px] font-medium text-black hover:bg-zinc-200 transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vexa&apos;e sor</span>
                </button>
              </div>
            </div>
          )}

          {/* 3-Column Discovery Inspiration Cards Grid */}
          <section aria-label="Keşif önerileri" className="pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MAP_DISCOVERY_IDEAS.map((idea) => (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => handleSelectDiscoveryIdea(idea)}
                  className="group relative aspect-[4/4.5] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141418] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <DiscoveryCardMedia idea={idea} />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex h-full flex-col justify-end p-4">
                    <span className="mb-1 inline-block text-[11px] font-medium uppercase tracking-wider text-zinc-300/85">
                      {idea.category}
                    </span>
                    <p className="text-[14px] font-medium leading-snug text-white">
                      {idea.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
