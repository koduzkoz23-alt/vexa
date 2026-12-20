import type {
  MascotAccessory,
  MascotArchetype,
  MascotExpression,
  MascotPalette,
} from '../lib/mascots.ts';

interface MascotSpriteProps {
  archetype: MascotArchetype;
  accentColor?: string;
  palette?: MascotPalette;
  accessory?: MascotAccessory;
  expression?: MascotExpression;
  sizeClass?: string;
}

export function CreateMascotOutlineIcon({
  className = 'h-7 w-7',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 4C9.5 4 6.5 9.8 6.5 16.5C6.5 22.8 9.9 27.5 16 27.5C22.1 27.5 25.5 22.8 25.5 16.5C25.5 9.8 22.5 4 16 4Z"
        stroke="white"
        strokeWidth="2"
      />
      <ellipse cx="13" cy="15.5" rx="1.5" ry="2.2" fill="white" />
      <ellipse cx="19" cy="15.5" rx="1.5" ry="2.2" fill="white" />
    </svg>
  );
}

function renderAccessoryOverlay(
  accessory: MascotAccessory,
  eyeColor: string
) {
  switch (accessory) {
    case 'antenna':
      return (
        <>
          <path d="M16 2.5V6.5" stroke={eyeColor} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="16" cy="2.2" r="1.6" fill={eyeColor} />
        </>
      );
    case 'halo':
      return (
        <ellipse
          cx="16"
          cy="4.2"
          rx="7.5"
          ry="2"
          stroke={eyeColor}
          strokeWidth="1.4"
          strokeDasharray="2 1.5"
        />
      );
    case 'visor':
      return (
        <rect
          x="9.5"
          y="12.2"
          width="13"
          height="5"
          rx="2.5"
          fill="#09090B"
          fillOpacity="0.6"
          stroke={eyeColor}
          strokeWidth="1.2"
        />
      );
    case 'glasses':
      return (
        <>
          <circle cx="12.8" cy="15.5" r="3" stroke={eyeColor} strokeWidth="1.3" />
          <circle cx="19.2" cy="15.5" r="3" stroke={eyeColor} strokeWidth="1.3" />
          <path d="M15.8 15.5H16.2" stroke={eyeColor} strokeWidth="1.3" />
        </>
      );
    case 'sprout':
      return (
        <>
          <path d="M16 7.5V3.5" stroke="#4ADE80" strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="13.5" cy="4.2" rx="2.4" ry="1.3" transform="rotate(-22 13.5 4.2)" fill="#4ADE80" />
          <ellipse cx="18.5" cy="4.2" rx="2.4" ry="1.3" transform="rotate(22 18.5 4.2)" fill="#86EFAC" />
        </>
      );
    case 'spark':
      return (
        <path
          d="M25.5 4.5L26.3 6.7L28.5 7.5L26.3 8.3L25.5 10.5L24.7 8.3L22.5 7.5L24.7 6.7L25.5 4.5Z"
          fill={eyeColor}
        />
      );
    default:
      return null;
  }
}

function renderCustomEyes(
  expression: MascotExpression,
  eyeColor: string,
  cy = 15.5
) {
  switch (expression) {
    case 'cool':
      return (
        <>
          <rect x="10.8" y={cy - 1} width="4" height="2" rx="1" fill={eyeColor} />
          <rect x="17.2" y={cy - 1} width="4" height="2" rx="1" fill={eyeColor} />
        </>
      );
    case 'curious':
      return (
        <>
          <circle cx="12.8" cy={cy} r="1.7" fill={eyeColor} />
          <circle cx="19.2" cy={cy - 0.5} r="1.3" fill={eyeColor} />
        </>
      );
    case 'focused':
      return (
        <>
          <path d={`M11.3 ${cy - 1.2}L14.3 ${cy - 0.3}`} stroke={eyeColor} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M20.7 ${cy - 1.2}L17.7 ${cy - 0.3}`} stroke={eyeColor} strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="12.8" cy={cy + 0.6} r="1.2" fill={eyeColor} />
          <circle cx="19.2" cy={cy + 0.6} r="1.2" fill={eyeColor} />
        </>
      );
    case 'happy':
    default:
      return (
        <>
          <circle cx="12.8" cy={cy} r="1.5" fill={eyeColor} />
          <circle cx="19.2" cy={cy} r="1.5" fill={eyeColor} />
        </>
      );
  }
}

export function MascotSprite({
  archetype,
  accentColor,
  palette,
  accessory = 'none',
  expression = 'happy',
  sizeClass = 'h-7 w-7',
}: MascotSpriteProps) {
  const primary = palette?.primary ?? accentColor;
  const secondary = palette?.secondary;
  const customEyes = palette?.eyeColor;

  const renderBase = () => {
    switch (archetype) {
      case 'kozmos': {
        const p = primary || '#3B82F6';
        const s = secondary || '#0F172A';
        const eyes = customEyes || '#93C5FD';
        return (
          <>
            <rect x="6" y="7" width="20" height="17" rx="6" fill={p} />
            <rect x="8.5" y="10.5" width="15" height="9.5" rx="3.5" fill={s} />
            {renderCustomEyes(expression, eyes, 15.2)}
            <path d="M12.5 26H19.5" stroke={p} strokeWidth="2.4" strokeLinecap="round" />
            {accessory === 'none' && (
              <>
                <circle cx="16" cy="4.5" r="1.5" fill={eyes} />
                <path d="M16 6V7.5" stroke={eyes} strokeWidth="1.4" />
              </>
            )}
          </>
        );
      }

      case 'dewey': {
        const p = primary || '#38BDF8';
        const s = secondary || '#0284C7';
        const eyes = customEyes || '#FFFFFF';
        return (
          <>
            <path
              d="M16 4C16 4 7.5 13 7.5 19.5C7.5 24.4 11.3 28 16 28C20.7 28 24.5 24.4 24.5 19.5C24.5 13 16 4 16 4Z"
              fill={p}
            />
            <path
              d="M16 8.5C16 8.5 10.5 15 10.5 19.5C10.5 22.8 12.9 25 16 25C19.1 25 21.5 22.8 21.5 19.5C21.5 15 16 8.5 16 8.5Z"
              fill={s}
            />
            {renderCustomEyes(expression, eyes, 19)}
          </>
        );
      }

      case 'fireball': {
        const p = primary || '#FB923C';
        const s = secondary || '#FDE047';
        const eyes = customEyes || '#18181B';
        return (
          <>
            <path
              d="M16.5 3.5C16.5 3.5 21.5 8.5 21 13C22.8 11.8 24 9.8 24 9.8C24 9.8 25.5 14 25 18.5C24.4 24.2 20.5 28 16 28C11.2 28 7.5 24.2 7.5 18.8C7.5 14 10.5 10.5 12 8.5C12 10.2 13 11.5 13 11.5C13 8.5 14.5 5.5 16.5 3.5Z"
              fill={p}
            />
            <path
              d="M16 14C19 16.5 20.5 19 20.5 21.8C20.5 24.6 18.5 26.5 16 26.5C13.5 26.5 11.5 24.6 11.5 21.8C11.5 19 13 16.5 16 14Z"
              fill={s}
            />
            {renderCustomEyes(expression, eyes, 20.2)}
          </>
        );
      }

      case 'hoots': {
        const p = primary || '#EA580C';
        const s = secondary || '#FEF3C7';
        const eyes = customEyes || '#18181B';
        return (
          <>
            <path
              d="M8.5 8L12 11H20L23.5 8L24.5 14.5C24.5 22 21 27 16 27C11 27 7.5 22 7.5 14.5L8.5 8Z"
              fill={p}
            />
            <circle cx="12.8" cy="16" r="3.4" fill={s} />
            <circle cx="19.2" cy="16" r="3.4" fill={s} />
            {renderCustomEyes(expression, eyes, 16)}
            <path d="M16 18L14.3 20.2H17.7L16 18Z" fill="#FBBF24" />
            <path d="M12.5 24.5H19.5" stroke="#FED7AA" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      }

      case 'rocky': {
        const p = primary || '#A8A29E';
        const s = secondary || '#D6D3D1';
        const eyes = customEyes || '#1C1917';
        return (
          <>
            <path
              d="M8.5 12L12.5 7.5L21 8L25 14.5L23.5 23.5L17.5 26.5H10.5L6.5 20.5L8.5 12Z"
              fill={p}
            />
            <path d="M12.5 7.5L21 8L24.5 14.5L16.5 13.5L12.5 7.5Z" fill={s} opacity="0.55" />
            {renderCustomEyes(expression, eyes, 16.8)}
            <path d="M14 21H18" stroke={eyes} strokeWidth="1.7" strokeLinecap="round" />
          </>
        );
      }

      case 'seedy': {
        const p = primary || '#D9F99D';
        const leaf = secondary || '#4ADE80';
        const eyes = customEyes || '#14532D';
        return (
          <>
            <path d="M16 10.5V5.5" stroke={leaf} strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="12.5" cy="6.5" rx="3.2" ry="1.8" transform="rotate(-22 12.5 6.5)" fill={leaf} />
            <ellipse cx="19.5" cy="6.5" rx="3.2" ry="1.8" transform="rotate(22 19.5 6.5)" fill="#86EFAC" />
            <rect x="8.5" y="10.5" width="15" height="15.5" rx="5" fill={p} />
            {renderCustomEyes(expression, eyes, 17.5)}
            <path d="M14 21.2C14.8 22 17.2 22 18 21.2" stroke={eyes} strokeWidth="1.5" strokeLinecap="round" />
          </>
        );
      }

      case 'stacky': {
        const p = primary || '#6366F1';
        const s = secondary || '#4338CA';
        const eyes = customEyes || '#FFFFFF';
        return (
          <>
            <rect x="8" y="6.5" width="16" height="5.5" rx="2.2" fill="#818CF8" />
            <rect x="7" y="13" width="18" height="6" rx="2.2" fill={p} />
            <rect x="8.5" y="20" width="15" height="5.5" rx="2.2" fill={s} />
            {renderCustomEyes(expression, eyes, 16)}
          </>
        );
      }

      case 'bsod': {
        const p = primary || '#2563EB';
        const frame = secondary || '#E2E8F0';
        const eyes = customEyes || '#FFFFFF';
        return (
          <>
            <rect x="6.5" y="6.5" width="19" height="16" rx="3.5" fill={frame} />
            <rect x="8.5" y="8.5" width="15" height="11.5" rx="2" fill={p} />
            {renderCustomEyes(expression, eyes, 13.8)}
            <path d="M13 17.5H19" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="12" y="23.5" width="8" height="2.5" rx="1" fill="#94A3B8" />
          </>
        );
      }

      case 'null-signal': {
        const frame = secondary || '#18181B';
        const eyes = customEyes || primary || '#EF4444';
        return (
          <>
            <rect x="6.5" y="6.5" width="19" height="17" rx="4" fill={frame} stroke="#3F3F46" strokeWidth="1.5" />
            <rect x="9" y="9.5" width="14" height="10" rx="2" fill="#09090B" />
            <path d="M11.5 13L14 15.5M14 13L11.5 15.5" stroke={eyes} strokeWidth="1.7" strokeLinecap="round" />
            <path d="M18 13L20.5 15.5M20.5 13L18 15.5" stroke={eyes} strokeWidth="1.7" strokeLinecap="round" />
            <path d="M11 25.5H21" stroke="#3F3F46" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      }
    }
  };

  return (
    <svg viewBox="0 0 32 32" className={sizeClass} fill="none" aria-hidden="true">
      {renderBase()}
      {accessory !== 'none' &&
        renderAccessoryOverlay(accessory, customEyes || '#E2E8F0')}
    </svg>
  );
}
