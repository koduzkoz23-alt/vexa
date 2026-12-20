import { GoogleGenAI } from '@google/genai';
import {
  normalizeGeneratedMascotDesign,
  type GeneratedMascotDesign,
} from '../src/lib/mascots.ts';
import {
  buildPersonalizationPromptSection,
  normalizePersonalizationSettings,
  type PersonalizationSettings,
} from '../src/lib/personalization.ts';
import { shouldElevateReasoningLevel } from '../src/lib/generalSettings.ts';
import { buildSensitiveContentPromptSection } from '../src/lib/safetySettings.ts';
import { buildGroundingContext } from '../src/lib/siteCleaner.ts';
import type { ChatAttachment, SiteSourceRef, ThinkingMode } from '../src/types/chat.ts';
import { getSiteDocs, syncSiteContent } from './siteFetcher.ts';

export interface IncomingChatMessage {
  role: 'user' | 'assistant';
  content: string;
  attachments?: ChatAttachment[];
}

export interface ChatRequestPayload {
  messages: IncomingChatMessage[];
  extraSiteNotes?: string;
  thinkingMode?: ThinkingMode;
  modelMode?: 'fast' | 'balanced' | 'deep';
  higherReasoningEnabled?: boolean;
  reduceSensitiveContent?: boolean;
  personalization?: Partial<PersonalizationSettings>;
}

export type InteractionContentBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; mime_type: string; data: string }
  | { type: 'document'; mime_type: string; data: string }
  | { type: 'audio'; mime_type: string; data: string }
  | { type: 'video'; mime_type: string; data: string };

export interface InteractionInputStep {
  type: 'user_input' | 'model_output';
  content: InteractionContentBlock[];
}

export const MODEL_NAME = 'gemini-4-hydrogen';
export const FAST_MODEL_NAME = 'gemini-3.5-flash-lite';

let cachedGeminiClient: GoogleGenAI | null = null;
let cachedGeminiKey = '';

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  if (cachedGeminiClient && cachedGeminiKey === apiKey) {
    return cachedGeminiClient;
  }
  cachedGeminiKey = apiKey;
  cachedGeminiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedGeminiClient;
}

export function resolveChatExecutionProfile(params: {
  thinkingMode?: ThinkingMode;
  modelMode?: 'fast' | 'balanced' | 'deep';
  higherReasoningEnabled?: boolean;
  queryText: string;
  hasAttachments?: boolean;
}): {
  model: string;
  thinkingLevel: 'minimal' | 'low' | 'medium' | 'high';
  conciseMode: boolean;
} {
  const isDeep = params.thinkingMode === 'deep' || params.modelMode === 'deep';
  if (isDeep) {
    return {
      model: MODEL_NAME,
      thinkingLevel: 'high',
      conciseMode: false,
    };
  }

  if (params.modelMode === 'balanced') {
    return {
      model: MODEL_NAME,
      thinkingLevel: params.hasAttachments ? 'medium' : 'low',
      conciseMode: false,
    };
  }

  if (params.hasAttachments) {
    return {
      model: MODEL_NAME,
      thinkingLevel: 'low',
      conciseMode: true,
    };
  }

  const elevated =
    params.modelMode === undefined &&
    shouldElevateReasoningLevel({
      thinkingMode: params.thinkingMode ?? 'fast',
      higherReasoningEnabled: params.higherReasoningEnabled ?? false,
      queryText: params.queryText,
      hasAttachments: params.hasAttachments,
    }) === 'high';

  if (elevated) {
    return {
      model: MODEL_NAME,
      thinkingLevel: 'medium',
      conciseMode: false,
    };
  }

  return {
    model: FAST_MODEL_NAME,
    thinkingLevel: 'minimal',
    conciseMode: true,
  };
}

function buildSystemInstruction(
  groundingContext: string,
  personalizationSection?: string,
  sensitiveContentSection?: string,
  conciseMode = false
): string {
  return [
    'Sen geliştiriciler, araştırmacılar ve üretken çalışma alanları için tasarlanmış kişisel yapay zeka asistanı "Vexa"sın.',
    'Kullanıcılarla net, güvenilir, teknik olarak titiz ve anlaşılır bir Türkçe (veya kullanıcının yazdığı dilde) iletişim kur.',
    ...(conciseMode
      ? [
          'HIZLI MOD: Gereksiz giriş cümlelerini ve tekrarı atla; doğrudan, net, profesyonel ve uygulanabilir yanıt ver.',
        ]
      : []),
    '',
    'TEMEL KURALLAR:',
    '1. VEXA KİMLİĞİ VE DÜRÜSTLÜK: Kendini her zaman Vexa olarak tanıt. Bağlamda veya kullanıcının paylaştığı belgelerde bulunmayan proje, dosya, URL, API yanıtı veya veriyi asla tahmin etme ya da uydurma.',
    '2. BİLGİ TABANI VE EK NOTLAR: Aşağıda doğrulanmış bilgi tabanı kayıtları veya kullanıcının ek notları verilmişse bunlara öncelik ver; kaynak gösterirken yalnızca bağlamda yer alan gerçek URL adreslerini Markdown bağlantısı (`[Başlık](URL)`) olarak paylaş.',
    '3. YAZILIM, BİLİM VE GÜNLÜK ÇALIŞMA: Kodlama, mimari tasarım, hata ayıklama, veri analizi, bilim ve günlük araştırma sorularında doğrudan uygulanabilir, düzenli ve açıklayıcı yanıtlar sun.',
    '4. GÖRSEL VE DOSYA ANALİZİ: Kullanıcı görsel, belge, kod veya metin dosyası eklediyse bunları dikkatle incele ve sorusunu dosya içeriğine göre yanıtla.',
    ...(personalizationSection ? ['', personalizationSection] : []),
    ...(sensitiveContentSection ? ['', sensitiveContentSection] : []),
    ...(groundingContext ? ['', groundingContext] : []),
  ].join('\n');
}

export function attachmentsToContentBlocks(
  attachments?: ChatAttachment[]
): InteractionContentBlock[] {
  if (!attachments || attachments.length === 0) return [];
  const blocks: InteractionContentBlock[] = [];

  for (const att of attachments.slice(0, 6)) {
    if (att.textContent) {
      blocks.push({
        type: 'text',
        text: `[Eklenen Dosya: ${att.name}]\n${att.textContent.slice(0, 30000)}`,
      });
      continue;
    }

    if (att.base64Data && att.mimeType) {
      const lowerMime = att.mimeType.trim().toLowerCase();
      if (lowerMime.startsWith('image/')) {
        blocks.push({
          type: 'image',
          mime_type: lowerMime === 'image/jpg' ? 'image/jpeg' : lowerMime,
          data: att.base64Data,
        });
      } else if (lowerMime === 'application/pdf') {
        blocks.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: att.base64Data,
        });
      } else if (lowerMime.startsWith('audio/')) {
        blocks.push({
          type: 'audio',
          mime_type: lowerMime,
          data: att.base64Data,
        });
      } else if (lowerMime.startsWith('video/')) {
        blocks.push({
          type: 'video',
          mime_type: lowerMime,
          data: att.base64Data,
        });
      } else {
        blocks.push({
          type: 'text',
          text: `[Eklenen Dosya: ${att.name} (${att.mimeType})]`,
        });
      }
    }
  }

  return blocks;
}

export function buildInteractionInputSteps(
  messages: IncomingChatMessage[]
): InteractionInputStep[] {
  const recentMessages = messages.slice(-16);
  const steps: InteractionInputStep[] = [];

  for (const msg of recentMessages) {
    const content: InteractionContentBlock[] = [
      ...attachmentsToContentBlocks(msg.attachments),
    ];

    if (msg.content.trim()) {
      content.push({ type: 'text', text: msg.content });
    } else if (content.length > 0 && msg.role === 'user') {
      content.push({
        type: 'text',
        text: 'Eklediğim dosyayı veya görseli inceleyip açıklar mısın?',
      });
    }

    if (content.length === 0) {
      continue;
    }

    steps.push({
      type: msg.role === 'assistant' ? 'model_output' : 'user_input',
      content,
    });
  }

  return steps;
}

export function extractJsonObjectText(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '{}';
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const firstBrace = withoutFence.indexOf('{');
  const lastBrace = withoutFence.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return withoutFence.slice(firstBrace, lastBrace + 1);
  }
  return withoutFence || '{}';
}

export function mapGeminiErrorToTurkish(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);

  if (msg === 'MISSING_API_KEY') {
    return 'Gemini API anahtarı henüz tanımlanmamış. Lütfen Settings > Secrets panelinden GEMINI_API_KEY değerini kontrol edin.';
  }
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(msg)) {
    return 'Gemini API anahtarı geçersiz veya yetkisiz görünüyor. Lütfen Settings > Secrets panelinden anahtarınızı kontrol edin.';
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
    return 'Şu anda istek kotası dolu görünüyor. Lütfen kısa bir süre sonra tekrar deneyin.';
  }
  if (/NOT_FOUND|404/i.test(msg)) {
    return 'Yapay zeka modeline erişilemedi. Lütfen biraz sonra tekrar deneyin.';
  }
  return 'Yanıt üretilirken geçici bir bağlantı hatası oluştu. Lütfen tekrar deneyin.';
}

export async function streamVexaChat(
  payload: ChatRequestPayload,
  onSources: (sources: SiteSourceRef[]) => void,
  onDelta: (text: string) => void
): Promise<void> {
  const docs = getSiteDocs();
  if (docs.length === 0) {
    // Do not block the user's chat response waiting for external website fetches
    void syncSiteContent().catch(() => {});
  }

  const lastMessageProbe = payload.messages[payload.messages.length - 1];
  const probeQueryText = lastMessageProbe?.content ?? '';
  const profile = resolveChatExecutionProfile({
    thinkingMode: payload.thinkingMode ?? 'fast',
    modelMode: payload.modelMode,
    higherReasoningEnabled: payload.higherReasoningEnabled ?? false,
    queryText: probeQueryText,
    hasAttachments: Boolean(lastMessageProbe?.attachments?.length),
  });

  const historyWindow = profile.conciseMode ? 8 : 14;
  const recentMessages = payload.messages.slice(-historyWindow);
  const lastUserMessage = [...recentMessages].reverse().find((m) => m.role === 'user');
  const queryText = lastUserMessage?.content ?? '';

  const { matchedDocs, contextText } = buildGroundingContext(
    docs,
    queryText,
    payload.extraSiteNotes
  );

  const compactContextText =
    profile.conciseMode && contextText.length > 6000
      ? contextText.slice(0, 6000)
      : contextText;

  const sourceRefs: SiteSourceRef[] = matchedDocs.map((doc) => ({
    title: doc.title,
    url: doc.url,
    kind: doc.kind,
    publishedAt: doc.publishedAt,
  }));
  onSources(sourceRefs);

  const ai = createGeminiClient();
  const normalizedPersonalization = normalizePersonalizationSettings(
    payload.personalization
  );
  const personalizationSection = buildPersonalizationPromptSection(
    normalizedPersonalization
  );
  const sensitiveContentSection = buildSensitiveContentPromptSection(
    payload.reduceSensitiveContent
  );
  const systemInstruction = buildSystemInstruction(
    compactContextText,
    personalizationSection,
    sensitiveContentSection,
    profile.conciseMode
  );

  const inputSteps = buildInteractionInputSteps(recentMessages);

  const stream = await ai.interactions.create({
    model: profile.model,
    input: inputSteps,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: profile.thinkingLevel,
    },
    stream: true,
    store: false,
  });

  for await (const event of stream) {
    if (
      event.event_type === 'step.delta' &&
      event.delta.type === 'text' &&
      event.delta.text
    ) {
      onDelta(event.delta.text);
    }
  }
}

export async function designCustomMascot(
  prompt: string
): Promise<GeneratedMascotDesign> {
  const ai = createGeminiClient();

  const interaction = await ai.interactions.create({
    model: MODEL_NAME,
    input: `Kullanıcının çalışma alanı için bir dijital maskot tasarla:\n"${prompt.trim()}"`,
    system_instruction: [
      'Sen Vexa platformunun maskot ve karakter tasarımcısısın.',
      'Kullanıcının Türkçe tarifine uygun yaratıcı bir maskot kimliği, renk paleti, silüeti, aksesuarı ve ifadesini JSON olarak döndür.',
      'Metin alanları (name, tagline, greeting) doğal, akıcı ve sıcak bir Türkçe olsun.',
      'name en fazla 2-3 kelime, tagline en fazla 1 kısa cümle, greeting ise kısa bir selamlama cümlesi olsun.',
      'Renkler koyu siyah arka plan (#08080B) üzerinde yüksek kontrast ve uyumlu bir görünüm sunan 6 haneli #RRGGBB hex kodları olsun.',
    ].join('\n'),
    generation_config: {
      thinking_level: 'low',
    },
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Yaratıcı Türkçe maskot adı' },
          tagline: { type: 'string', description: 'Maskotu tanıtan kısa Türkçe alt başlık' },
          greeting: { type: 'string', description: 'Sohbet başında görünecek kısa selamlama cümlesi' },
          archetype: {
            type: 'string',
            description:
              'Şunlardan biri: kozmos, dewey, fireball, hoots, rocky, seedy, stacky, bsod, null-signal',
          },
          accessory: {
            type: 'string',
            description:
              'Şunlardan biri: none, antenna, halo, visor, glasses, sprout, spark',
          },
          expression: {
            type: 'string',
            description: 'Şunlardan biri: happy, curious, focused, cool',
          },
          primaryColor: { type: 'string', description: 'Ana gövde hex rengi (#RRGGBB)' },
          secondaryColor: { type: 'string', description: 'İkincil/detay hex rengi (#RRGGBB)' },
          eyeColor: { type: 'string', description: 'Göz/parıltı hex rengi (#RRGGBB)' },
        },
        required: [
          'name',
          'tagline',
          'greeting',
          'archetype',
          'accessory',
          'expression',
          'primaryColor',
          'secondaryColor',
          'eyeColor',
        ],
      },
    },
  });

  const rawText = extractJsonObjectText(interaction.output_text ?? '{}');
  const parsed = JSON.parse(rawText) as Record<string, unknown>;
  return normalizeGeneratedMascotDesign(parsed, prompt);
}
