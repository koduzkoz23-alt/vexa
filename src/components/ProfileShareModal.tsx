import { useEffect, useState } from 'react';
import { Check, Copy, Globe, Lock, X } from 'lucide-react';
import {
  getProfileDisplayUrl,
  getProfileShareUrl,
  type AvatarPresetId,
} from '../lib/publicProfile.ts';
import { ProfileAvatar } from './ProfileAvatar.tsx';

interface ProfileShareModalProps {
  fullName: string;
  username: string;
  avatarPresetId: AvatarPresetId;
  photoUrl?: string;
  isPublic: boolean;
  onTogglePublic: (next: boolean) => void;
  onClose: () => void;
}

export function ProfileShareModal({
  fullName,
  username,
  avatarPresetId,
  photoUrl,
  isPublic,
  onTogglePublic,
  onClose,
}: ProfileShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [socialToast, setSocialToast] = useState<string | null>(null);
  const [showLearnMore, setShowLearnMore] = useState(false);

  const displayUrl = getProfileDisplayUrl(username);
  const shareUrl = getProfileShareUrl(username);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback for restricted clipboard contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSocialShare = async (network: 'X' | 'LinkedIn' | 'Reddit') => {
    const shareText = `${fullName} (@${username}) — Vexa Profili: ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Ignore clipboard failure
    }
    setSocialToast(`${network} için paylaşım bağlantısı kopyalandı.`);
    window.setTimeout(() => setSocialToast(null), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-profile-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] rounded-[24px] border border-white/10 bg-[#1B1B1D] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <h2
            id="share-profile-title"
            className="text-[16px] font-semibold text-white"
          >
            Profilini paylaş
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Profile Preview Card */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#232326] px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <ProfileAvatar
              fullName={fullName}
              presetId={avatarPresetId}
              photoUrl={photoUrl}
              sizeClass="h-10 w-10"
              textSizeClass="text-[13.5px]"
            />
            <div className="min-w-0">
              <div className="truncate text-[13.5px] font-semibold text-white">
                {fullName}
              </div>
              <div className="truncate text-[12px] text-zinc-400">
                @{username}
              </div>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-zinc-300">
            {isPublic ? (
              <>
                <Globe className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Herkese açık</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                <span>Gizli</span>
              </>
            )}
          </span>
        </div>

        {/* Public Visibility Toggle Card */}
        <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#232326] px-3.5 py-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">
                  Herkese açık profil
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-zinc-400">
                  Herkes profilini keşfedebilir.{' '}
                  <button
                    type="button"
                    onClick={() => setShowLearnMore((prev) => !prev)}
                    className="underline underline-offset-2 text-zinc-300 hover:text-white"
                  >
                    Daha fazla bilgi edin
                  </button>
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isPublic}
              aria-label="Herkese açık profil"
              onClick={() => onTogglePublic(!isPublic)}
              className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors ${
                isPublic ? 'bg-[#0A84FF]' : 'bg-white/20'
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  isPublic ? 'left-[18px]' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          {showLearnMore && (
            <p className="mt-2.5 border-t border-white/[0.08] pt-2.5 text-[11.5px] leading-relaxed text-zinc-400">
              Herkese açık profil etkinleştirildiğinde kullanıcı adınız, seçtiğiniz istatistikler, vitrin siteleriniz ve içgörüleriniz bağlantıya sahip kişiler tarafından görüntülenebilir. E-posta adresiniz ve sohbetleriniz hiçbir zaman paylaşılmaz.
            </p>
          )}
        </div>

        {/* Copy URL Row */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#2B2B2F] px-3.5 py-2.5">
          <span className="truncate text-[12.5px] text-zinc-200 select-all">
            {displayUrl}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Profil bağlantısını kopyala"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {copied && (
          <p className="mt-2 text-[11.5px] text-emerald-400" role="status">
            Profil bağlantısı panoya kopyalandı.
          </p>
        )}

        {/* Social Share Buttons */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleSocialShare('X')}
            aria-label="X üzerinde paylaş"
            className="flex h-10 items-center justify-center rounded-full border border-white/[0.1] bg-[#232326] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleSocialShare('LinkedIn')}
            aria-label="LinkedIn üzerinde paylaş"
            className="flex h-10 items-center justify-center rounded-full border border-white/[0.1] bg-[#232326] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleSocialShare('Reddit')}
            aria-label="Reddit üzerinde paylaş"
            className="flex h-10 items-center justify-center rounded-full border border-white/[0.1] bg-[#232326] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zm5.35-11.2a1.35 1.35 0 0 0-2.3-.95 6.8 6.8 0 0 0-2.77-1.08l.5-2.33 1.63.35a1 1 0 1 0 .14-.62l-1.95-.42a.32.32 0 0 0-.38.25l-.56 2.66a6.9 6.9 0 0 0-2.9 1.09 1.35 1.35 0 1 0-1.5 2.16c-.04.22-.06.44-.06.67 0 2.34 2.73 4.24 6.1 4.24s6.1-1.9 6.1-4.24c0-.23-.02-.45-.06-.67.42-.24.71-.7.71-1.24zM9.2 12.6a.95.95 0 1 1 1.9 0 .95.95 0 0 1-1.9 0zm5.6 0a.95.95 0 1 1-1.9 0 .95.95 0 0 1 1.9 0zm-5.22 2.95a.32.32 0 0 1 .45 0c.58.58 1.5.82 2.47.82.97 0 1.89-.24 2.47-.82a.32.32 0 1 1 .45.45c-.74.74-1.84 1.02-2.92 1.02-1.08 0-2.18-.28-2.92-1.02a.32.32 0 0 1 0-.45z" />
            </svg>
          </button>
        </div>

        {socialToast && (
          <p className="mt-2.5 text-center text-[11.5px] text-zinc-300" role="status">
            {socialToast}
          </p>
        )}
      </div>
    </div>
  );
}
