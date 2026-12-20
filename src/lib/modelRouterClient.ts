export type ModelRouterMode = 'fast' | 'balanced' | 'deep';
export type ModelRouterProvider = 'deepseek' | 'openai';

export interface ModelRouterRequest {
  mode: ModelRouterMode;
  prompt: string;
}

export interface ModelRouterResponse {
  ok: boolean;
  provider: ModelRouterProvider | null;
  model: string | null;
  reply: string | null;
  error: string | null;
}

export interface ModelTierOption {
  id: ModelRouterMode;
  label: string;
  primaryLabel: string;
  fallbackLabel: string;
  description: string;
}

export const MODEL_ROUTER_TIERS: ModelTierOption[] = [
  {
    id: 'fast',
    label: 'Hızlı',
    primaryLabel: 'DeepSeek Flash',
    fallbackLabel: 'GPT-6 Luna',
    description: 'Hızlı sohbet, /takip ve kısa işler',
  },
  {
    id: 'balanced',
    label: 'Dengeli',
    primaryLabel: 'DeepSeek V4 Pro',
    fallbackLabel: 'GPT-6.2 Sol',
    description: 'Kodlama, Artifact, ATS ve mülakat',
  },
  {
    id: 'deep',
    label: 'Derin',
    primaryLabel: 'GPT-6.3 Astra',
    fallbackLabel: 'DeepSeek V4 Pro',
    description: 'Derin akıl yürütme ve zorlu analiz',
  },
];

export const MODEL_MODE_STORAGE_KEY = 'vexa_model_router_mode_v1';
export const MODEL_MODE_UPDATED_EVENT = 'vexa:model-mode-updated';

export function isValidModelRouterMode(value: unknown): value is ModelRouterMode {
  return value === 'fast' || value === 'balanced' || value === 'deep';
}

export function loadSelectedModelMode(): ModelRouterMode {
  if (typeof window === 'undefined') return 'fast';
  try {
    const saved = window.localStorage.getItem(MODEL_MODE_STORAGE_KEY);
    if (isValidModelRouterMode(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'fast';
}

export function saveSelectedModelMode(mode: ModelRouterMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MODEL_MODE_STORAGE_KEY, mode);
    window.dispatchEvent(new CustomEvent(MODEL_MODE_UPDATED_EVENT, { detail: mode }));
  } catch {
    // Ignore storage write errors
  }
}

function isValidProvider(value: unknown): value is ModelRouterProvider {
  return value === 'deepseek' || value === 'openai';
}

export function normalizeModelRouterResponse(
  payload: unknown,
  httpStatus?: number
): ModelRouterResponse {
  if (!payload || typeof payload !== 'object') {
    return {
      ok: false,
      provider: null,
      model: null,
      reply: null,
      error: `[model_router] Geçersiz JSON yanıtı${typeof httpStatus === 'number' ? ` (HTTP ${httpStatus})` : ''}.`,
    };
  }

  const record = payload as Record<string, unknown>;
  const ok = record.ok === true;
  const provider = isValidProvider(record.provider) ? record.provider : null;
  const model = typeof record.model === 'string' && record.model.trim() ? record.model.trim() : null;
  const reply = typeof record.reply === 'string' ? record.reply : null;
  const error =
    typeof record.error === 'string' && record.error.trim()
      ? record.error.trim()
      : ok
        ? null
        : `[model_router] Bilinmeyen sunucu hatası${typeof httpStatus === 'number' ? ` (HTTP ${httpStatus})` : ''}.`;

  if (ok && (!reply || !provider || !model)) {
    return {
      ok: false,
      provider,
      model,
      reply: null,
      error: error ?? '[model_router] Sunucu yanıtında beklenen model veya içerik alanları eksik.',
    };
  }

  return {
    ok,
    provider,
    model,
    reply,
    error,
  };
}

/**
 * PHP model_router.php uç noktasına sadece { mode, prompt } göndererek yanıt alır.
 * Hata durumunda bile standart { ok, provider, model, reply, error } nesnesi döner.
 */
export async function callModelRouter(
  input: ModelRouterRequest,
  signal?: AbortSignal
): Promise<ModelRouterResponse> {
  const trimmedPrompt = input.prompt.trim();
  if (!trimmedPrompt) {
    return {
      ok: false,
      provider: null,
      model: null,
      reply: null,
      error: '[model_router] prompt alanı boş olamaz.',
    };
  }

  try {
    const response = await fetch('/model_router.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        mode: input.mode,
        prompt: trimmedPrompt,
      }),
      signal,
    });

    let parsed: unknown = null;
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }

    const normalized = normalizeModelRouterResponse(parsed, response.status);
    if (!response.ok && normalized.ok) {
      return {
        ...normalized,
        ok: false,
        reply: null,
        error: `[model_router] HTTP ${response.status} sunucu hatası.`,
      };
    }

    return normalized;
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? '[model_router] İstek kullanıcı tarafından iptal edildi.'
        : `[model_router] Ağ bağlantı hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`;

    return {
      ok: false,
      provider: null,
      model: null,
      reply: null,
      error: message,
    };
  }
}

/**
 * Başarısız model_router.php yanıtını Firestore system_logs kaydı için uygun formata çevirir.
 */
export function formatModelRouterSystemLogError(
  mode: ModelRouterMode,
  response: ModelRouterResponse
): { source: 'api'; level: 'error'; message: string; context: string } {
  return {
    source: 'api',
    level: 'error',
    message: response.error ?? `[model_router][mode=${mode}] Bilinmeyen API hatası.`,
    context: `endpoint=/model_router.php mode=${mode} provider=${response.provider ?? 'none'} model=${response.model ?? 'none'}`,
  };
}
