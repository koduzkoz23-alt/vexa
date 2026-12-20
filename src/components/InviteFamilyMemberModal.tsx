import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  ALL_COUNTRY_CALLING_CODES,
  filterCountryCallingCodes,
  getCountryCallingCodeByIso,
} from '../lib/countryCallingCodes.ts';
import {
  createFamilyMemberLink,
  validateFamilyInvite,
  type FamilyContactMethod,
  type FamilyInviteRole,
  type FamilyMemberLink,
} from '../lib/parentalControls.ts';

interface InviteFamilyMemberModalProps {
  onInviteSent: (member: FamilyMemberLink) => void;
  onOpenGuide: () => void;
  onClose: () => void;
}

export function InviteFamilyMemberModal({
  onInviteSent,
  onOpenGuide,
  onClose,
}: InviteFamilyMemberModalProps) {
  const [contactMethod, setContactMethod] =
    useState<FamilyContactMethod>('email');
  const [emailValue, setEmailValue] = useState('');
  const [phoneValue, setPhoneValue] = useState('');
  const [selectedCountryIso, setSelectedCountryIso] = useState('TR');
  const [role, setRole] = useState<FamilyInviteRole | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const countryMenuRef = useRef<HTMLDivElement | null>(null);
  const countrySearchInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCountry = useMemo(
    () => getCountryCallingCodeByIso(selectedCountryIso),
    [selectedCountryIso]
  );

  const filteredCountries = useMemo(
    () => filterCountryCallingCodes(countrySearch),
    [countrySearch]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCountryOpen) {
          e.preventDefault();
          e.stopPropagation();
          setIsCountryOpen(false);
          return;
        }
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isCountryOpen, onClose]);

  useEffect(() => {
    if (!isCountryOpen) return;
    setCountrySearch('');
    window.setTimeout(() => countrySearchInputRef.current?.focus(), 0);

    const onPointerDown = (e: PointerEvent) => {
      if (
        countryMenuRef.current &&
        !countryMenuRef.current.contains(e.target as Node)
      ) {
        setIsCountryOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isCountryOpen]);

  const canAttemptSend =
    role !== null &&
    (contactMethod === 'email'
      ? emailValue.trim().length > 0
      : phoneValue.trim().length > 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateFamilyInvite({
      contactMethod,
      emailValue,
      phoneValue,
      dialCode: selectedCountry.dialCode,
      role,
    });
    if (!check.valid || !role) {
      setErrorMsg(check.error ?? 'Lütfen bilgileri kontrol edin.');
      return;
    }

    const record = createFamilyMemberLink({
      role,
      contactMethod,
      emailValue,
      phoneValue,
      countryIso: selectedCountry.iso,
      dialCode: selectedCountry.dialCode,
    });
    onInviteSent(record);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-family-modal-title"
        className="relative z-10 w-full max-w-[440px] rounded-[22px] border border-white/[0.10] bg-[#212124] p-6 shadow-[0_28px_72px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="invite-family-modal-title"
            className="text-[17px] font-semibold tracking-tight text-white"
          >
            Aile üyesini davet et
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Aile üyesi davet penceresini kapat"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Contact field + toggle */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor={
                  contactMethod === 'email'
                    ? 'family-invite-email'
                    : 'family-invite-phone'
                }
                className="text-[13px] font-medium text-white"
              >
                {contactMethod === 'email'
                  ? 'E-posta adresi'
                  : 'Telefon numarası'}
              </label>

              <button
                type="button"
                onClick={() => {
                  setContactMethod((cur) =>
                    cur === 'email' ? 'phone' : 'email'
                  );
                  setErrorMsg(null);
                  setIsCountryOpen(false);
                }}
                className="text-[12.5px] font-medium text-zinc-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
              >
                {contactMethod === 'email'
                  ? 'Telefon numarası kullan'
                  : 'E-posta kullan'}
              </button>
            </div>

            {contactMethod === 'email' ? (
              <input
                id="family-invite-email"
                type="email"
                value={emailValue}
                onChange={(e) => {
                  setEmailValue(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="ad@e-posta.com"
                autoFocus
                className="h-10 w-full rounded-xl border border-[#0285FF]/80 bg-[#1B1B1E] px-3.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
              />
            ) : (
              <div ref={countryMenuRef} className="relative flex items-center gap-2">
                <button
                  id="family-country-code-button"
                  type="button"
                  aria-label={`Ülke kodu: ${selectedCountry.nameTr} (${selectedCountry.dialCode})`}
                  aria-haspopup="listbox"
                  aria-expanded={isCountryOpen}
                  onClick={() => setIsCountryOpen((cur) => !cur)}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.14] bg-[#1B1B1E] px-3 text-[13px] font-medium text-white hover:bg-[#26262B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors font-mono tabular-nums"
                >
                  <span>{selectedCountry.dialCode}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                      isCountryOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <input
                  id="family-invite-phone"
                  type="tel"
                  value={phoneValue}
                  onChange={(e) => {
                    setPhoneValue(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="Telefon numarası"
                  autoFocus
                  className="h-10 min-w-0 flex-1 rounded-xl border border-white/[0.14] bg-[#1B1B1E] px-3.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none font-mono tabular-nums"
                />

                {isCountryOpen && (
                  <div className="absolute left-0 top-full z-40 mt-2 w-[320px] max-w-[calc(100vw-48px)] overflow-hidden rounded-2xl border border-white/12 bg-[#212126] shadow-[0_20px_48px_rgba(0,0,0,0.85)]">
                    <div className="border-b border-white/[0.08] px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Search
                          className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                          aria-hidden="true"
                        />
                        <input
                          ref={countrySearchInputRef}
                          type="text"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder="Ülke adı veya kod (+90, +49...)"
                          aria-label="Ülke veya telefon kodu ara"
                          className="w-full bg-transparent text-[12.5px] text-white placeholder:text-zinc-500 focus:outline-none"
                        />
                        {countrySearch.trim().length > 0 && (
                          <button
                            type="button"
                            onClick={() => setCountrySearch('')}
                            aria-label="Ülke aramasını temizle"
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div
                      role="listbox"
                      aria-label={`Ülke telefon kodları (${ALL_COUNTRY_CALLING_CODES.length} ülke)`}
                      className="max-h-[260px] overflow-y-auto p-1.5 space-y-0.5"
                    >
                      {filteredCountries.length === 0 ? (
                        <p className="px-3 py-4 text-center text-[12px] text-zinc-400">
                          Eşleşen ülke bulunamadı
                        </p>
                      ) : (
                        filteredCountries.map((country) => {
                          const isSelected = country.iso === selectedCountry.iso;
                          return (
                            <button
                              key={country.iso}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setSelectedCountryIso(country.iso);
                                setIsCountryOpen(false);
                              }}
                              className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[12.5px] transition-colors ${
                                isSelected
                                  ? 'bg-white/[0.08] font-medium text-white'
                                  : 'text-zinc-200 hover:bg-white/[0.06] hover:text-white'
                              }`}
                            >
                              <span className="min-w-0 flex-1 truncate">
                                <span className="mr-2 font-mono text-[11px] text-zinc-400">
                                  {country.iso.replace('_TRNC', '')}
                                </span>
                                <span>{country.nameTr}</span>
                              </span>
                              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] text-zinc-300 tabular-nums">
                                <span>{country.dialCode}</span>
                                {isSelected && (
                                  <Check
                                    className="h-3.5 w-3.5 text-white"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-400">
              Aile üyen Vexa&apos;i ilk kez kullanıyorsa kendisinden bir
              hesap oluşturması istenecek.
            </p>
          </div>

          {/* Bu kişi: role selection */}
          <fieldset className="space-y-2.5">
            <legend className="text-[13px] font-medium text-white">
              Bu kişi:
            </legend>

            <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-zinc-200">
              <input
                type="radio"
                name="family-invite-role"
                checked={role === 'parent'}
                onChange={() => {
                  setRole('parent');
                  setErrorMsg(null);
                }}
                className="h-4 w-4 accent-white"
              />
              <span>Ebeveynim veya vasim</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-zinc-200">
              <input
                type="radio"
                name="family-invite-role"
                checked={role === 'child'}
                onChange={() => {
                  setRole('child');
                  setErrorMsg(null);
                }}
                className="h-4 w-4 accent-white"
              />
              <span>Çocuğum</span>
            </label>
          </fieldset>

          {role === 'parent' && (
            <p className="text-[11.5px] leading-relaxed text-zinc-400">
              Ebeveynin veya vasin, deneyimine yön vermeye yardımcı olmak için
              belirli özellikleri ayarlayabilecek, süre sınırları belirleyebilecek
              ve güvenlik önlemleri ekleyebilecek. Güvenlikle ilgili bazı nadir
              durumlar dışında, Vexa ile yaptığın konuşmaların
              ayrıntılarını paylaşmayacağız. Hesaplar arasındaki bağlantıyı
              istediğin zaman kaldırabilirsin.{' '}
              <button
                type="button"
                onClick={onOpenGuide}
                className="text-zinc-200 underline underline-offset-2 hover:text-white"
              >
                Daha fazla bilgi edin
              </button>
            </p>
          )}

          {role === 'child' && (
            <p className="text-[11.5px] leading-relaxed text-zinc-400">
              Çocuğun kabul ederse onun bazı ayarlarını yönetebilir, süre
              sınırları belirleyebilir ve ailene uygun güvenlik önlemleri
              ekleyebilirsin. Güvenlikle ilgili bazı nadir durumlar dışında,
              ergenlik çağındaki çocuğunun Vexa ile yaptığı konuşmaların
              ayrıntılarına erişemezsin. Hesaplar arasındaki bağlantıyı istediğin
              zaman kaldırabilirsin.{' '}
              <button
                type="button"
                onClick={onOpenGuide}
                className="text-zinc-200 underline underline-offset-2 hover:text-white"
              >
                Daha fazla bilgi edin
              </button>
            </p>
          )}

          {errorMsg && (
            <p role="alert" className="text-[12px] text-rose-400">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-full border border-white/[0.10] bg-[#2B2B30] px-4 text-[13px] font-medium text-white hover:bg-[#35353B] transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={!canAttemptSend}
              className={`h-9 rounded-full px-4 text-[13px] font-semibold transition-colors ${
                canAttemptSend
                  ? 'bg-white text-black hover:bg-zinc-200'
                  : 'bg-[#48484E] text-zinc-300 cursor-not-allowed opacity-70'
              }`}
            >
              Gönder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
