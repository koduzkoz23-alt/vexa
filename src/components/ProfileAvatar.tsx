import { useState } from 'react';
import {
  AVATAR_PRESETS,
  getInitials,
  type AvatarPresetId,
} from '../lib/publicProfile.ts';

interface ProfileAvatarProps {
  fullName: string;
  presetId: AvatarPresetId;
  photoUrl?: string;
  sizeClass?: string;
  textSizeClass?: string;
}

export function ProfileAvatar({
  fullName,
  presetId,
  photoUrl,
  sizeClass = 'h-20 w-20',
  textSizeClass = 'text-[26px]',
}: ProfileAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const preset =
    AVATAR_PRESETS.find((item) => item.id === presetId) ?? AVATAR_PRESETS[0];
  const initials = getInitials(fullName);

  if (photoUrl && !imgFailed) {
    return (
      <img
        src={photoUrl}
        alt={fullName}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} shrink-0 rounded-full object-cover border border-white/10`}
      />
    );
  }

  return (
    <div
      aria-label={fullName}
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full font-medium tracking-tight select-none ${preset.containerClass} ${preset.textClass} ${textSizeClass}`}
    >
      {initials}
    </div>
  );
}
