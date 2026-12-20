interface TemplateArtworkProps {
  templateId: string;
  className?: string;
}

export function TemplateArtwork({ templateId, className = 'h-full w-full' }: TemplateArtworkProps) {
  switch (templateId) {
    case 'anime-reaction-gif':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#FAF6EE" />
          <path d="M22 44c12-16 32-8 22 10-8-4-16-2-22-10Z" fill="#FF79B0" />
          <path d="M188 30c18-16 38 4 16 26-10-8-14-14-16-26Z" fill="#FF79B0" />
          <path d="M56 178c-12-30-6-96 24-122 24-20 62-20 84 4 24 26 24 88 12 118Z" fill="#FF6B1A" />
          <ellipse cx="120" cy="116" rx="48" ry="52" fill="#FDE0C8" />
          <path d="M70 98c12-28 42-40 76-28 20 8 28 24 30 42-18-18-32-24-56-16-18 6-34 8-50 2Z" fill="#FF6B1A" />
          <path d="M88 106c-12-10-22 2-12 16 6 8 14 12 18 14 6-6 8-18-6-30Z" fill="#FF4B96" />
          <path d="M152 106c12-10 22 2 12 16-6 8-14 12-18 14-6-6-8-18 6-30Z" fill="#FF4B96" />
          <path d="M108 144c6 10 18 10 24 0-6-4-18-4-24 0Z" fill="#EC6A6A" />
          <path d="M52 240l18-58h100l18 58Z" fill="#1D5EFF" />
          <path d="M84 198l14-42c6-4 14 2 10 14l-6 28Z" fill="#FDE0C8" />
          <path d="M156 198l-14-42c-6-4-14 2-10 14l6 28Z" fill="#FDE0C8" />
          <circle cx="46" cy="136" r="5" fill="#FBBF24" />
          <circle cx="196" cy="128" r="4" fill="#FBBF24" />
        </svg>
      );
    case 'kus-bakisi':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="grass" cx="50%" cy="50%" r="70%">
              <stop offset="0%" stopColor="#6AA832" />
              <stop offset="100%" stopColor="#264E14" />
            </radialGradient>
          </defs>
          <rect width="240" height="240" fill="url(#grass)" />
          <g opacity="0.3" stroke="#9BE15D" strokeWidth="2">
            <path d="M25 35l10 12M55 70l-8 14M180 40l12 10M205 180l-12 14M40 190l14-10" />
          </g>
          <ellipse cx="120" cy="132" rx="22" ry="30" fill="#D98A4E" />
          <circle cx="120" cy="100" r="18" fill="#F5E6D3" />
          <ellipse cx="102" cy="96" rx="7" ry="12" fill="#C9733B" />
          <ellipse cx="138" cy="96" rx="7" ry="12" fill="#C9733B" />
          <circle cx="120" cy="94" r="3" fill="#1F2937" />
        </svg>
      );
    case 'koleksiyonluk-teneke-kutu':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#B5CEB2" />
          <rect x="44" y="24" width="152" height="92" rx="14" fill="#2A2F2D" stroke="#D1D5DB" strokeWidth="4" />
          <rect x="56" y="34" width="60" height="44" rx="4" transform="rotate(-5 86 56)" fill="#93C5FD" stroke="#fff" strokeWidth="4" />
          <rect x="122" y="34" width="60" height="44" rx="4" transform="rotate(6 152 56)" fill="#FDE68A" stroke="#fff" strokeWidth="4" />
          <rect x="44" y="122" width="152" height="96" rx="14" fill="#373A36" stroke="#D1D5DB" strokeWidth="4" />
          <circle cx="84" cy="160" r="22" fill="#E5E7EB" />
          <circle cx="84" cy="160" r="10" fill="#1F2937" />
          <rect x="122" y="140" width="56" height="58" rx="8" fill="#4B5563" />
          <circle cx="150" cy="162" r="14" fill="#60A5FA" />
        </svg>
      );
    case '80lere-donus':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#6C584C" />
          <path d="M74 114c-10-34 8-76 46-76s56 42 46 76" fill="#261C18" />
          <circle cx="120" cy="108" r="34" fill="#E6B89C" />
          <rect x="94" y="96" width="22" height="14" rx="4" fill="#18181B" />
          <rect x="124" y="96" width="22" height="14" rx="4" fill="#18181B" />
          <path d="M54 240l20-84h92l20 84Z" fill="#6D94B8" />
          <rect x="96" y="156" width="48" height="84" fill="#F43F5E" />
        </svg>
      );
    case 'karikatur':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E88E5" />
              <stop offset="100%" stopColor="#7DD3FC" />
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#sky)" />
          <circle cx="120" cy="96" r="46" fill="#F5C7A9" />
          <path d="M70 92c4-34 26-50 50-50s46 16 50 50c-14-14-30-22-50-22s-36 8-50 22Z" fill="#5D3A24" />
          <circle cx="102" cy="98" r="8" fill="#1F2937" />
          <circle cx="138" cy="98" r="8" fill="#1F2937" />
          <path d="M106 118c8 8 20 8 28 0" stroke="#9A4E3B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M62 240l18-86h80l18 86Z" fill="#475569" />
          <ellipse cx="170" cy="184" rx="28" ry="20" fill="#F3D19C" />
          <circle cx="160" cy="180" r="4" fill="#EF4444" />
          <circle cx="174" cy="176" r="4" fill="#3B82F6" />
          <circle cx="182" cy="188" r="4" fill="#FACC15" />
        </svg>
      );
    case 'eskiz':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#F7F7F5" />
          <path d="M120 128v78" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          <path d="M120 178c18-16 32-10 34 0-12 8-22 8-34 0Z" fill="#22C55E" />
          <circle cx="120" cy="70" r="24" fill="none" stroke="#18181B" strokeWidth="3" />
          <circle cx="148" cy="100" r="24" fill="none" stroke="#18181B" strokeWidth="3" />
          <circle cx="92" cy="100" r="24" fill="none" stroke="#18181B" strokeWidth="3" />
          <circle cx="120" cy="126" r="24" fill="none" stroke="#18181B" strokeWidth="3" />
          <circle cx="120" cy="98" r="18" fill="#FB923C" stroke="#18181B" strokeWidth="3" />
          <ellipse cx="70" cy="40" rx="8" ry="5" fill="#FACC15" stroke="#18181B" strokeWidth="2" />
        </svg>
      );
    case 'cikartmalar':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#F4F4F5" />
          <circle cx="72" cy="72" r="42" fill="#FDE047" />
          <circle cx="72" cy="74" r="22" fill="#18181B" />
          <circle cx="65" cy="72" r="3" fill="#fff" />
          <circle cx="79" cy="72" r="3" fill="#fff" />
          <circle cx="174" cy="68" r="34" fill="#16A34A" />
          <rect x="160" y="68" width="28" height="20" rx="4" fill="#D97706" />
          <circle cx="174" cy="56" r="12" fill="#86EFAC" />
          <rect x="86" y="114" width="102" height="96" rx="22" fill="#EA580C" />
          <circle cx="137" cy="158" r="24" fill="#FED7AA" />
          <path d="M115 166c4 16 40 16 44 0-12 8-32 8-44 0Z" fill="#9A3412" />
        </svg>
      );
    case 'fotograf-kabini':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#1F1F23" />
          <circle cx="94" cy="112" r="42" fill="#A1A1AA" />
          <circle cx="152" cy="118" r="40" fill="#71717A" />
          <path d="M44 240c10-48 42-68 78-68s68 20 78 68Z" fill="#3F3F46" />
        </svg>
      );
    case 'y2k-dijital-makine':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#94A3B8" />
          <circle cx="120" cy="96" r="36" fill="#C28D6B" />
          <path d="M84 90c0-26 16-46 36-46s36 20 36 46" fill="#18181B" />
          <rect x="96" y="88" width="48" height="14" rx="6" fill="#581C87" opacity="0.8" />
          <path d="M62 240l16-86h84l16 86Z" fill="#F472B6" />
          <circle cx="152" cy="196" r="20" fill="#CBD5E1" />
        </svg>
      );
    case 'anime':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="animeSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="65%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#animeSky)" />
          <circle cx="116" cy="92" r="34" fill="#FDBA74" />
          <path d="M78 82c12-34 54-40 76-14l-14 18-32-12Z" fill="#0F172A" />
          <path d="M72 240l26-96h52l22 96Z" fill="#F8FAFC" />
        </svg>
      );
    case '70ler-tarzi-portre':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#C4B5A3" />
          <circle cx="120" cy="92" r="34" fill="#D99B78" />
          <path d="M84 94c0-32 18-48 36-48s36 16 36 48" fill="#271E19" />
          <path d="M52 240l22-90h92l22 90Z" fill="#7C4A2D" />
          <path d="M96 150l24 44 24-44Z" fill="#F3E8D2" />
        </svg>
      );
    case 'empresyonist-tablo':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#7C98B6" />
          <rect y="128" width="240" height="112" fill="#4C749E" />
          <path d="M40 156h150" stroke="#FBBF24" strokeWidth="8" strokeDasharray="16 12" opacity="0.65" />
          <circle cx="154" cy="98" r="24" fill="#D99474" />
          <path d="M116 240l18-100h50l16 100Z" fill="#F3E5D8" />
        </svg>
      );
    case 'pin-koleksiyonu':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#9572C4" />
          <rect x="44" y="34" width="64" height="32" rx="10" fill="#FBCFE8" stroke="#FDE047" strokeWidth="3" />
          <circle cx="176" cy="60" r="24" fill="#D97706" stroke="#FDE047" strokeWidth="3" />
          <circle cx="76" cy="126" r="28" fill="#1D4ED8" stroke="#FDE047" strokeWidth="3" />
          <circle cx="172" cy="136" r="28" fill="#F3F4F6" stroke="#FDE047" strokeWidth="3" />
          <rect x="134" y="176" width="76" height="40" rx="8" fill="#EA580C" stroke="#FDE047" strokeWidth="3" />
        </svg>
      );
    case 'su-alti':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#463A2E" />
          <circle cx="116" cy="118" r="54" fill="#C98E70" />
          <path d="M56 72c44 26 96-14 140 28" stroke="#E0F2FE" strokeWidth="6" fill="none" opacity="0.55" />
          <path d="M36 144c54-22 92 22 154-12" stroke="#BAE6FD" strokeWidth="5" fill="none" opacity="0.45" />
          <circle cx="178" cy="70" r="6" fill="#E0F2FE" opacity="0.7" />
          <circle cx="192" cy="96" r="4" fill="#E0F2FE" opacity="0.6" />
        </svg>
      );
    case '3d-avatar':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="avatarSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#7DD3FC" />
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#avatarSky)" />
          <circle cx="62" cy="186" r="36" fill="#E0F2FE" opacity="0.85" />
          <circle cx="182" cy="190" r="40" fill="#E0F2FE" opacity="0.85" />
          <circle cx="120" cy="126" r="46" fill="#F3C1A3" />
          <path d="M68 124c0-40 24-66 52-66s52 26 52 66" fill="#271C19" />
          <rect x="84" y="114" width="72" height="20" rx="10" fill="#F97316" />
        </svg>
      );
    case 'maket-seti':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#D4D4D8" />
          <rect x="26" y="24" width="188" height="192" rx="8" fill="none" stroke="#16A34A" strokeWidth="6" />
          <line x1="120" y1="24" x2="120" y2="216" stroke="#16A34A" strokeWidth="5" />
          <circle cx="72" cy="78" r="24" fill="#22C55E" />
          <rect x="148" y="54" width="40" height="58" rx="6" fill="#22C55E" />
          <circle cx="168" cy="166" r="24" fill="none" stroke="#15803D" strokeWidth="6" />
        </svg>
      );
    case '16-bitlik-atari':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#1E293B" />
          <rect y="180" width="240" height="60" fill="#475569" />
          <rect x="92" y="48" width="56" height="56" fill="#FDBA74" />
          <rect x="84" y="104" width="72" height="56" fill="#2563EB" />
          <rect x="84" y="160" width="24" height="54" fill="#EF4444" />
          <rect x="132" y="160" width="24" height="54" fill="#EF4444" />
        </svg>
      );
    case 'el-yazisi-stili':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#60A5FA" />
          <circle cx="120" cy="94" r="34" fill="#FDBA74" />
          <path d="M84 240l16-94h40l16 94Z" fill="#F8FAFC" />
          <path d="M52 54c14 14 26 14 38 6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="176" cy="56" r="6" fill="none" stroke="#fff" strokeWidth="2.5" />
        </svg>
      );
    case 'makyaj-rehberi':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#9E8774" />
          <circle cx="120" cy="108" r="52" fill="#C98A6B" />
          <ellipse cx="98" cy="106" rx="8" ry="4" fill="#1F2937" />
          <ellipse cx="142" cy="106" rx="8" ry="4" fill="#1F2937" />
          <ellipse cx="96" cy="122" rx="12" ry="6" fill="#FB7185" opacity="0.5" />
          <ellipse cx="144" cy="122" rx="12" ry="6" fill="#FB7185" opacity="0.5" />
        </svg>
      );
    case 'karalama':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#0F766E" />
          <circle cx="96" cy="96" r="24" fill="#111827" stroke="#F8FAFC" strokeWidth="3" />
          <circle cx="152" cy="102" r="22" fill="#111827" stroke="#F8FAFC" strokeWidth="3" />
          <path d="M60 240l20-96h80l20 96Z" fill="#065F46" stroke="#F8FAFC" strokeWidth="3" />
        </svg>
      );
    case 'kafasi-sallanan-figur':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#27272A" />
          <ellipse cx="120" cy="214" rx="44" ry="12" fill="#18181B" />
          <path d="M98 142h44l8 64H90Z" fill="#3B82F6" />
          <circle cx="120" cy="92" r="40" fill="#F5C7A9" />
          <path d="M80 76c4-32 76-32 80 0-20-8-60-8-80 0Z" fill="#F472B6" />
        </svg>
      );
    case 'minik-ben':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#3F2E26" />
          <rect y="172" width="240" height="68" fill="#7C4D34" />
          <circle cx="120" cy="76" r="32" fill="#C98A6B" />
          <path d="M74 172l14-60h64l14 60Z" fill="#18181B" />
          <circle cx="64" cy="156" r="12" fill="#F59E0B" />
          <circle cx="176" cy="156" r="12" fill="#F59E0B" />
        </svg>
      );
    case 'kesit':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#D6D1C9" />
          <path d="M78 44h84c28 0 46 30 46 74s-18 76-46 76H78Z" fill="#1E3A8A" />
          <circle cx="118" cy="118" r="46" fill="#27272A" stroke="#D4AF37" strokeWidth="6" />
          <circle cx="118" cy="118" r="22" fill="#94A3B8" />
        </svg>
      );
    case 'fotograflari-iyilestir':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#64748B" />
          <circle cx="66" cy="54" r="36" fill="#EAB308" />
          <circle cx="164" cy="48" r="34" fill="#EF4444" />
          <rect y="148" width="240" height="92" fill="#60A5FA" />
          <ellipse cx="120" cy="156" rx="46" ry="20" fill="#F8FAFC" />
        </svg>
      );
    case 'seyahat-tutkusu':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#B89068" />
          <rect x="26" y="70" width="96" height="128" rx="6" transform="rotate(-8 74 134)" fill="#7DD3FC" stroke="#fff" strokeWidth="6" />
          <rect x="112" y="28" width="100" height="124" rx="4" transform="rotate(6 162 90)" fill="#F3E8D2" />
          <line x1="126" y1="54" x2="194" y2="54" stroke="#78716C" strokeWidth="3" />
          <line x1="126" y1="74" x2="188" y2="74" stroke="#78716C" strokeWidth="3" />
          <circle cx="184" cy="186" r="18" fill="#1D4ED8" stroke="#fff" strokeWidth="4" />
        </svg>
      );
    case 'gece-flasi':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#121215" />
          <circle cx="122" cy="112" r="46" fill="#E4C8B4" />
          <ellipse cx="94" cy="96" rx="16" ry="24" fill="#27272A" />
          <ellipse cx="150" cy="96" rx="16" ry="24" fill="#27272A" />
          <ellipse cx="122" cy="134" rx="12" ry="16" fill="#F472B6" />
        </svg>
      );
    case 'teknik-cizim-posteri':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#0B4DB8" />
          <g stroke="#60A5FA" strokeWidth="0.7" opacity="0.4">
            <line x1="60" y1="0" x2="60" y2="240" />
            <line x1="120" y1="0" x2="120" y2="240" />
            <line x1="180" y1="0" x2="180" y2="240" />
            <line x1="0" y1="60" x2="240" y2="60" />
            <line x1="0" y1="120" x2="240" y2="120" />
            <line x1="0" y1="180" x2="240" y2="180" />
          </g>
          <path d="M120 64c34 0 54 28 44 66-8 34-28 54-44 54s-36-20-44-54c-10-38 10-66 44-66Z" fill="none" stroke="#E0F2FE" strokeWidth="2.5" />
          <line x1="120" y1="48" x2="120" y2="196" stroke="#93C5FD" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>
      );
    case 'renk-analizi':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="80" height="120" fill="#93C5FD" />
          <rect x="80" width="80" height="120" fill="#C4B5FD" />
          <rect x="160" width="80" height="120" fill="#E5E7EB" />
          <rect y="120" width="80" height="120" fill="#FDE68A" />
          <rect x="80" y="120" width="80" height="120" fill="#D97706" />
          <rect x="160" y="120" width="80" height="120" fill="#92400E" />
          <circle cx="40" cy="56" r="18" fill="#D99B78" />
          <circle cx="120" cy="56" r="18" fill="#D99B78" />
          <circle cx="200" cy="56" r="18" fill="#D99B78" />
          <circle cx="40" cy="176" r="18" fill="#D99B78" />
          <circle cx="120" cy="176" r="18" fill="#D99B78" />
          <circle cx="200" cy="176" r="18" fill="#D99B78" />
        </svg>
      );
    case 'cizgi-roman':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#1D4ED8" />
          <ellipse cx="128" cy="144" rx="68" ry="52" fill="#F97316" stroke="#18181B" strokeWidth="5" />
          <circle cx="118" cy="144" r="34" fill="#A16207" stroke="#18181B" strokeWidth="4" />
          <circle cx="64" cy="58" r="36" fill="#F8FAFC" stroke="#18181B" strokeWidth="4" />
          <text x="46" y="64" fontSize="14" fontWeight="bold" fill="#18181B">FIT!</text>
        </svg>
      );
    case 'anime-cizgi-romani':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#D4D4D8" />
          <rect x="12" y="12" width="216" height="102" fill="#E4E4E7" stroke="#18181B" strokeWidth="3" />
          <rect x="12" y="124" width="216" height="104" fill="#E4E4E7" stroke="#18181B" strokeWidth="3" />
          <circle cx="72" cy="64" r="24" fill="#A1A1AA" />
          <circle cx="176" cy="78" r="16" fill="#18181B" />
          <circle cx="72" cy="176" r="24" fill="#A1A1AA" />
          <circle cx="176" cy="190" r="16" fill="#18181B" />
        </svg>
      );
    case 'fantastik-gazete':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#DFDCD5" />
          <rect x="16" y="16" width="208" height="26" fill="#18181B" />
          <rect x="16" y="54" width="208" height="20" fill="#3F3F46" />
          <rect x="52" y="88" width="136" height="136" fill="#71717A" />
          <circle cx="120" cy="146" r="34" fill="#D4D4D8" />
        </svg>
      );
    case 'film-seridi':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#090D16" />
          <rect x="12" y="14" width="216" height="98" fill="#1E293B" />
          <rect x="12" y="128" width="216" height="98" fill="#1E293B" />
          <circle cx="126" cy="62" r="24" fill="#E2E8F0" />
          <circle cx="126" cy="176" r="24" fill="#CBD5E1" />
        </svg>
      );
    case 'hipergercek-duvar-kagidi':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#3A4722" />
          <path d="M120 220c-20-60 40-100 10-140-26-34-70-4-54 34 12 28 52 24 44-4" stroke="#A3E635" strokeWidth="14" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'el-fali':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#F4F1EA" />
          <path d="M96 196v-64l-24-28 12-12 20 24V54h14v56l8-64h14l-4 64 16-54 14 4-14 62 20-34 12 8-28 56v44Z" fill="#E6B89C" />
          <path d="M104 142c16-14 34-14 44-2" stroke="#EF4444" strokeWidth="2.5" fill="none" />
          <path d="M106 164c12-12 28-8 34 12" stroke="#3B82F6" strokeWidth="2.5" fill="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <rect width="240" height="240" fill="#1E293B" />
          <circle cx="120" cy="120" r="50" fill="#38BDF8" opacity="0.6" />
        </svg>
      );
  }
}
