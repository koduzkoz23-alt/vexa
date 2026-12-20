import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  Phone,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import {
  PARENTAL_CONTROLS_UPDATED_EVENT,
  loadFamilyMembers,
  saveFamilyMembers,
  type ChildControlSettings,
  type FamilyMemberLink,
} from '../lib/parentalControls.ts';
import { InviteFamilyMemberModal } from './InviteFamilyMemberModal.tsx';
import { ParentalControlsGuideModal } from './ParentalControlsGuideModal.tsx';

function formatShortDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

export function ParentalControlsPanel() {
  const [members, setMembers] = useState<FamilyMemberLink[]>(() =>
    loadFamilyMembers()
  );
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    const sync = () => setMembers(loadFamilyMembers());
    window.addEventListener(PARENTAL_CONTROLS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PARENTAL_CONTROLS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const handleInviteSent = (record: FamilyMemberLink) => {
    const next = saveFamilyMembers([record, ...members]);
    setMembers(next);
    setIsInviteOpen(false);
  };

  const handleAcceptDemoInvite = (id: string) => {
    const next = saveFamilyMembers(
      members.map((m) => (m.id === id ? { ...m, status: 'linked' } : m))
    );
    setMembers(next);
  };

  const handleRemoveMember = (id: string) => {
    const next = saveFamilyMembers(members.filter((m) => m.id !== id));
    setMembers(next);
  };

  const handleToggleChildControl = (
    id: string,
    key: keyof Pick<
      ChildControlSettings,
      | 'reduceSensitiveContent'
      | 'quietHoursEnabled'
      | 'disableVoiceMode'
      | 'disableImageGeneration'
      | 'disableMemory'
    >
  ) => {
    const next = saveFamilyMembers(
      members.map((m) =>
        m.id === id
          ? {
              ...m,
              controls: {
                ...m.controls,
                [key]: !m.controls[key],
              },
            }
          : m
      )
    );
    setMembers(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-white">
            Ebeveyn denetimleri
          </h1>
          <p className="mt-1 text-[13.5px] text-zinc-400">
            Ebeveyn denetimleri ile bağlı aile hesaplarını yönet
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsGuideOpen(true)}
          aria-label="Ebeveyn denetimleri hakkında yardım aç"
          className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="border-t border-white/[0.08] pt-5 space-y-5">
        <p className="text-[13px] leading-relaxed text-zinc-300">
          Ebeveynler ve gençler hesaplarını birbirine bağlayabilir. Böylece
          ebeveynler, belirli özellikleri ayarlamak, sınırlar koymak ve
          ailelerine uygun güvenlik önlemleri eklemek için araçlara erişebilir.{' '}
          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            className="text-zinc-200 underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded transition-colors"
          >
            Daha fazla bilgi edin
          </button>
        </p>

        <div>
          <button
            type="button"
            onClick={() => setIsInviteOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.12] bg-[#1E1E22] px-4 text-[13px] font-medium text-white hover:bg-[#27272D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Aile üyesi ekle</span>
          </button>
        </div>

        {members.length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="text-[14px] font-semibold text-white">
              Aile üyeleri
            </h2>
            <div className="space-y-3">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl border border-white/[0.10] bg-[#0B0B0D] p-4 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white">
                          {member.contactMethod === 'phone' ? (
                            <Phone
                              className="h-3.5 w-3.5 text-zinc-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Mail
                              className="h-3.5 w-3.5 text-zinc-400"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate font-mono tabular-nums">
                            {member.contactValue}
                          </span>
                        </span>

                        <span className="text-[12px] text-zinc-400">
                          {member.role === 'child'
                            ? '· Çocuğum'
                            : '· Ebeveyn veya Vasi'}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 text-[12px] font-medium ${
                            member.status === 'linked'
                              ? 'text-emerald-400'
                              : 'text-amber-300'
                          }`}
                        >
                          {member.status === 'linked' ? (
                            <>
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Bağlı</span>
                            </>
                          ) : (
                            <>
                              <Clock
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Davet bekleniyor</span>
                            </>
                          )}
                        </span>
                      </div>

                      <p className="text-[11.5px] text-zinc-500 font-mono tabular-nums">
                        Gönderim: {formatShortDate(member.invitedAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {member.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleAcceptDemoInvite(member.id)}
                          className="inline-flex h-7 items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11.5px] font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Bağlantıyı onayla</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.id)}
                        className="inline-flex h-7 items-center gap-1 rounded-full border border-white/[0.12] bg-[#1E1E22] px-2.5 text-[11.5px] font-medium text-rose-300 hover:bg-rose-500/15 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Bağlantıyı kaldır</span>
                      </button>
                    </div>
                  </div>

                  {member.status === 'linked' && member.role === 'child' && (
                    <div className="divide-y divide-white/[0.06] border-t border-white/[0.08] pt-2">
                      <div className="flex items-center gap-2 pb-2 text-[12px] font-medium text-zinc-300">
                        <Shield className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                        <span>Genç hesabı güvenlik ayarları</span>
                      </div>

                      {(
                        [
                          {
                            key: 'reduceSensitiveContent',
                            label: 'Hassas içerikleri azalt',
                            desc: 'Yaşa uygun olmayan ve grafik içerikleri ek güvenlik eşiğiyle sınırla',
                          },
                          {
                            key: 'quietHoursEnabled',
                            label: 'Sessiz saatler (22:00 – 07:00)',
                            desc: 'Gece ve dinlenme saatlerinde erişimi sınırla',
                          },
                          {
                            key: 'disableVoiceMode',
                            label: 'Sesli sohbet modunu kapat',
                            desc: 'Gerçek zamanlı sesli görüşme özelliğini kısıtla',
                          },
                          {
                            key: 'disableImageGeneration',
                            label: 'Görsel oluşturmayı kapat',
                            desc: 'Yapay zeka ile yeni görsel üretimini devre dışı bırak',
                          },
                          {
                            key: 'disableMemory',
                            label: 'Kalıcı belleği kapat',
                            desc: 'Sohbetler arası kişisel bellek kaydını durdur',
                          },
                        ] as const
                      ).map((ctrl) => {
                        const enabled = member.controls[ctrl.key];
                        return (
                          <div
                            key={ctrl.key}
                            className="flex items-center justify-between gap-4 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="text-[12.5px] font-medium text-white">
                                {ctrl.label}
                              </div>
                              <div className="text-[11.5px] text-zinc-400">
                                {ctrl.desc}
                              </div>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              aria-label={`${member.contactValue} için ${ctrl.label}`}
                              onClick={() =>
                                handleToggleChildControl(member.id, ctrl.key)
                              }
                              className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
                                enabled ? 'bg-[#0285FF]' : 'bg-[#2C2C32]'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-150 ${
                                  enabled
                                    ? 'translate-x-[20px]'
                                    : 'translate-x-[2px]'
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {isInviteOpen && (
        <InviteFamilyMemberModal
          onInviteSent={handleInviteSent}
          onOpenGuide={() => setIsGuideOpen(true)}
          onClose={() => setIsInviteOpen(false)}
        />
      )}

      {isGuideOpen && (
        <ParentalControlsGuideModal
          onStartInvite={() => setIsInviteOpen(true)}
          onClose={() => setIsGuideOpen(false)}
        />
      )}
    </div>
  );
}
