import { addTaskReminder } from './tasksReminders.ts';

export interface SlashCommand {
  id: string;
  command: string; // e.g. "/sql"
  title: string;
  description: string;
  systemInstruction: string;
}

export const DEFAULT_SLASH_COMMANDS: SlashCommand[] = [
  {
    id: 'cmd-sql',
    command: '/sql',
    title: 'SQL ve Veritabanı Uzmanı',
    description: 'Doğrudan SQL sorguları, şemalar ve optimizasyon önerileri üret',
    systemInstruction: '[Sistem Talimatı (Mod: SQL Uzmanı)]: Girdi olarak verilen senaryo veya veri yapısı için eksiksiz, optimize edilmiş SQL sorguları, DDL/DML kodları ve kısa teknik açıklamalar üret. Gereksiz sohbetten kaçın.',
  },
  {
    id: 'cmd-debug',
    command: '/debug',
    title: 'Hata Ayıklama & Çözüm',
    description: 'Kodlardaki hataları nokta atışı tespit et ve düzeltilmiş kod ver',
    systemInstruction: '[Sistem Talimatı (Mod: Debugger)]: Verilen hata mesajı veya kod bloğunu analiz et, hatanın kök nedenini belirle ve anında çalışır düzeltilmiş kodu sun.',
  },
  {
    id: 'cmd-ozet',
    command: '/ozet',
    title: 'Profesyonel Madde Özet',
    description: 'Verilen metni veya içeriği net ve yapılı maddelere ayır',
    systemInstruction: '[Sistem Talimatı (Mod: Özetleyici)]: Verilen karmaşık metni veya dokümanı en önemli başlıklar ve net maddeler halinde yapılandırılmış profesyonel bir özete dönüştür.',
  },
  {
    id: 'cmd-fivem',
    command: '/fivem',
    title: 'FiveM & Lua Scripting',
    description: 'FiveM sunucu, ESX/QBCore Lua scriptleri ve optimizasyon',
    systemInstruction: '[Sistem Talimatı (Mod: FiveM Developer)]: FiveM, Lua, ESX ve QBCore ekosistemine uygun güvenli, performanslı server/client scriptleri ve NUI arayüz kodları yaz.',
  },
  {
    id: 'cmd-kod',
    command: '/kod',
    title: 'Temiz Kod Üretici',
    description: 'Sıfır laf, eksiksiz üretim kalitesinde kod yaz',
    systemInstruction: '[Sistem Talimatı (Mod: Clean Code Builder)]: Gereksiz açıklamalar yapmadan doğrudan production kalitesinde, tip güvenli ve eksiksiz kod blokları üret.',
  },
  {
    id: 'cmd-mimari',
    command: '/mimari',
    title: 'Sistem Mimarisi & Tasarım',
    description: 'Yazılım mimarisi, bileşenler ve veri akışı tasarımı',
    systemInstruction: '[Sistem Talimatı (Mod: Software Architect)]: Sağlam, ölçeklenebilir ve modern yazılım mimarisi desenleri, bileşen hiyerarşisi ve veri akış şemaları öner.',
  },
  {
    id: 'cmd-test',
    command: '/test',
    title: 'Test Senaryoları',
    description: 'Unit, integration ve uçtan uca test senaryoları yaz',
    systemInstruction: '[Sistem Talimatı (Mod: QA Test Engineer)]: Sağlanan kod veya bileşen için kapsamlı unit testleri, edge case senaryoları ve hata testleri yaz.',
  },
  {
    id: 'cmd-fikir',
    command: '/fikir',
    title: 'Yenilikçi Beyin Fırtınası',
    description: 'Yaratıcı özellikler, optimizasyon ve vizyon önerileri',
    systemInstruction: '[Sistem Talimatı (Mod: Innovation Strategist)]: Projeyi bir üst seviyeye taşıyacak yaratıcı özellikler, kullanıcı deneyimi iyileştirmeleri ve stratejik fikirler sun.',
  },
  {
    id: 'cmd-takip',
    command: '/takip',
    title: 'Akıllı Takip & Hatırlatma',
    description: 'tasks_reminders tablosuna yeni yarım kalan iş veya hatırlatıcı ekle',
    systemInstruction: '[Sistem Talimatı (Mod: Akıllı Takip)]: Görev hatırlatıcısı başarıyla kaydedildi ve aktif takibe alındı. Bu işi tamamlamak için adım adım yardımcı ol.',
  },
  {
    id: 'cmd-ats',
    command: '/ats',
    title: 'ATS CV Analizi & Skorlama',
    description: 'CV ile iş ilanını karşılaştırıp uyum skorunu ve eksik anahtar kelimeleri çıkar',
    systemInstruction: '[Sistem Talimatı (Mod: ATS CV Uzmanı)]: Kullanıcının sağladığı CV ve hedef iş ilanını titizlikle karşılaştır. Uyum skorunu, eksik anahtar kelimeleri ve ATS botlarının okuyabilmesi için biçim düzeltmelerini sun.',
  },
  {
    id: 'cmd-mulakat',
    command: '/mulakat',
    title: 'Mülakat Simülasyonu',
    description: 'Junior Frontend, Stajyer veya İK mülakatlarına canlı sorularla hazırlan',
    systemInstruction: '[Sistem Talimatı (Mod: Mülakat Koçu)]: Kullanıcıyı seçtiği rol ve seviyeye uygun olarak tek tek sorularla mülakat simülasyonuna al, her cevap sonrasında detaylı geribildirim ve ideal örnek yanıt ver.',
  },
];

export const STORAGE_CUSTOM_SLASH_COMMANDS = 'vexa_custom_slash_commands_v1';

export function loadCustomSlashCommands(): SlashCommand[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_SLASH_COMMANDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SlashCommand[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomSlashCommands(commands: SlashCommand[]): void {
  try {
    localStorage.setItem(STORAGE_CUSTOM_SLASH_COMMANDS, JSON.stringify(commands));
  } catch {
    // Ignore
  }
}

export function getAllSlashCommands(): SlashCommand[] {
  const custom = loadCustomSlashCommands();
  const map = new Map<string, SlashCommand>();
  for (const c of DEFAULT_SLASH_COMMANDS) map.set(c.command.toLowerCase(), c);
  for (const c of custom) map.set(c.command.toLowerCase(), c);
  return Array.from(map.values());
}

export function parseSlashCommandText(rawText: string): { instruction?: string; cleanText: string } {
  const trimmed = rawText.trim();
  if (!trimmed.startsWith('/')) {
    return { cleanText: rawText };
  }
  const spaceIdx = trimmed.indexOf(' ');
  const cmdKey = spaceIdx >= 0 ? trimmed.slice(0, spaceIdx).toLowerCase() : trimmed.toLowerCase();
  const argText = spaceIdx >= 0 ? trimmed.slice(spaceIdx + 1).trim() : '';

  if (cmdKey === '/takip' && argText) {
    addTaskReminder(argText);
  }

  const allCmds = getAllSlashCommands();
  const found = allCmds.find((c) => c.command.toLowerCase() === cmdKey);

  if (!found) {
    return { cleanText: rawText };
  }

  const instruction = found.systemInstruction;
  const cleanText = argText ? `${found.command} ${argText}` : `Lütfen ${found.title} modunda yardımcı ol.`;
  return { instruction, cleanText };
}
