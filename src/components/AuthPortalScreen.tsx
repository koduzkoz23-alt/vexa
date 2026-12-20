import { useEffect, useState, type FormEvent } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  Phone,
  X,
} from 'lucide-react';
import {
  isFirebaseProviderUnavailableError,
  mapFirebaseAuthErrorToTurkish,
  reloadCurrentUserCloud,
  resendEmailVerificationCloud,
  sendPasswordResetCloud,
  sendPhoneOtpCloud,
  signInWithAppleCloud,
  signInWithEmailCloud,
  signInWithGoogleCloud,
  signOutCloud,
  signUpWithEmailCloud,
} from '../lib/firestoreSync.ts';
import {
  authenticateEmailFallback,
  issuePhoneOtpFallback,
  signInAppleFallback,
  updateEmailPasswordFallback,
  verifyPhoneOtpFallback,
} from '../lib/localAuthSession.ts';

type AuthStep = 'providers' | 'email-password' | 'email-reset' | 'phone' | 'apple-continue';
type EmailAuthMode = 'signin' | 'signup';

interface CookiePrefs {
  essential: true;
  functional: boolean;
  analytics: boolean;
}

const COOKIE_PREFS_STORAGE_KEY = 'vexa_cookie_prefs_v1';

function loadCookiePrefs(): CookiePrefs {
  try {
    const raw = localStorage.getItem(COOKIE_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CookiePrefs>;
      return {
        essential: true,
        functional: parsed.functional !== false,
        analytics: Boolean(parsed.analytics),
      };
    }
  } catch {
    // Ignore storage issues
  }
  return { essential: true, functional: true, analytics: false };
}

interface AuthPortalScreenProps {
  pendingVerificationEmail?: string | null;
  externalError?: string | null;
  onAuthenticated?: () => void;
  onContinueAsGuest?: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
}

export function AuthPortalScreen({
  pendingVerificationEmail = null,
  externalError = null,
  onAuthenticated,
  onContinueAsGuest,
  onOpenTerms,
  onOpenPrivacy,
}: AuthPortalScreenProps) {
  const [step, setStep] = useState<AuthStep>('providers');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [emailMode, setEmailMode] = useState<EmailAuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);

  const [appleEmail, setAppleEmail] = useState('');
  const [appleName, setAppleName] = useState('');

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isFallbackPhoneFlow, setIsFallbackPhoneFlow] = useState(false);

  const [busyAction, setBusyAction] = useState<
    | null
    | 'google'
    | 'apple'
    | 'email'
    | 'phone-send'
    | 'phone-verify'
    | 'reset'
    | 'verify-check'
    | 'verify-resend'
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(externalError);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [isCookieModalOpen, setIsCookieModalOpen] = useState(false);
  const [cookiePrefs, setCookiePrefs] = useState<CookiePrefs>(loadCookiePrefs);

  useEffect(() => {
    if (externalError) {
      setErrorMsg(externalError);
    }
  }, [externalError]);

  const clearFeedback = () => {
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleGoogleSignIn = async () => {
    clearFeedback();
    setBusyAction('google');
    try {
      await signInWithGoogleCloud();
      onAuthenticated?.();
    } catch (err) {
      const mapped = mapFirebaseAuthErrorToTurkish(err);
      if (mapped) setErrorMsg(mapped);
    } finally {
      setBusyAction(null);
    }
  };

  const handleAppleSignIn = async () => {
    clearFeedback();
    setBusyAction('apple');
    try {
      await signInWithAppleCloud();
      onAuthenticated?.();
    } catch (err) {
      if (isFirebaseProviderUnavailableError(err)) {
        setStep('apple-continue');
      } else {
        const mapped = mapFirebaseAuthErrorToTurkish(err);
        if (mapped) setErrorMsg(mapped);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleAppleFallbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const res = signInAppleFallback(appleEmail, appleName);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    onAuthenticated?.();
  };

  const handleEmailContinue = (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    setEmail(trimmed);
    setStep('email-password');
  };

  const handleEmailAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (password.length < 6) {
      setErrorMsg('Şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    setBusyAction('email');
    try {
      if (emailMode === 'signin') {
        const user = await signInWithEmailCloud(email, password);
        if (user.emailVerified) {
          onAuthenticated?.();
        } else {
          setInfoMsg(
            'E-posta adresiniz henüz doğrulanmamış. Gelen kutunuzdaki doğrulama bağlantısına tıklayın.'
          );
        }
      } else {
        await signUpWithEmailCloud(email, password);
        setInfoMsg('Hesabınız oluşturuldu ve e-posta adresinize doğrulama bağlantısı gönderildi.');
      }
    } catch (err) {
      if (isFirebaseProviderUnavailableError(err)) {
        const fallbackRes = await authenticateEmailFallback(email, password, emailMode);
        if (!fallbackRes.ok) {
          setErrorMsg(fallbackRes.error);
        } else {
          onAuthenticated?.();
        }
      } else {
        const mapped = mapFirebaseAuthErrorToTurkish(err);
        if (mapped) setErrorMsg(mapped);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handlePasswordReset = async () => {
    clearFeedback();
    if (!email.trim()) {
      setErrorMsg('Şifre sıfırlama için önce e-posta adresinizi girin.');
      return;
    }
    setBusyAction('reset');
    try {
      await sendPasswordResetCloud(email);
      setInfoMsg(`${email} adresine şifre sıfırlama bağlantısı gönderildi.`);
    } catch (err) {
      if (isFirebaseProviderUnavailableError(err)) {
        setNewPassword('');
        setStep('email-reset');
      } else {
        const mapped = mapFirebaseAuthErrorToTurkish(err);
        if (mapped) setErrorMsg(mapped);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleLocalPasswordResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setBusyAction('reset');
    try {
      const res = await updateEmailPasswordFallback(email, newPassword);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      onAuthenticated?.();
    } finally {
      setBusyAction(null);
    }
  };

  const handleSendPhoneOtp = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (phoneNumber.replace(/\D/g, '').length < 10) {
      setErrorMsg('Lütfen geçerli bir telefon numarası girin (ör. +90 555 123 45 67).');
      return;
    }
    setBusyAction('phone-send');
    try {
      const confirmation = await sendPhoneOtpCloud(phoneNumber, 'vexa-phone-recaptcha');
      setIsFallbackPhoneFlow(false);
      setConfirmationResult(confirmation);
      setInfoMsg('Doğrulama kodu SMS olarak gönderildi.');
    } catch (err) {
      if (isFirebaseProviderUnavailableError(err)) {
        const otpRes = issuePhoneOtpFallback(phoneNumber);
        if (!otpRes.ok) {
          setErrorMsg(otpRes.error);
        } else {
          setIsFallbackPhoneFlow(true);
          setConfirmationResult(null);
          setInfoMsg(`Tek kullanımlık doğrulama kodunuz: ${otpRes.code}`);
        }
      } else {
        const mapped = mapFirebaseAuthErrorToTurkish(err);
        if (mapped) setErrorMsg(mapped);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleVerifyPhoneOtp = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (otpCode.trim().length < 6) {
      setErrorMsg('Lütfen 6 haneli doğrulama kodunu girin.');
      return;
    }
    setBusyAction('phone-verify');
    try {
      if (isFallbackPhoneFlow) {
        const verified = verifyPhoneOtpFallback(phoneNumber, otpCode);
        if (!verified.ok) {
          setErrorMsg(verified.error);
        } else {
          onAuthenticated?.();
        }
        return;
      }
      if (!confirmationResult) return;
      await confirmationResult.confirm(otpCode.trim());
      onAuthenticated?.();
    } catch (err) {
      const mapped = mapFirebaseAuthErrorToTurkish(err);
      if (mapped) setErrorMsg(mapped);
    } finally {
      setBusyAction(null);
    }
  };

  const handleCheckEmailVerified = async () => {
    clearFeedback();
    setBusyAction('verify-check');
    try {
      const refreshed = await reloadCurrentUserCloud();
      if (refreshed?.emailVerified) {
        onAuthenticated?.();
      } else {
        setErrorMsg(
          'Doğrulama henüz tamamlanmamış görünüyor. E-postanızdaki bağlantıya tıklayıp tekrar deneyin.'
        );
      }
    } catch (err) {
      const mapped = mapFirebaseAuthErrorToTurkish(err);
      if (mapped) setErrorMsg(mapped);
    } finally {
      setBusyAction(null);
    }
  };

  const handleResendVerification = async () => {
    clearFeedback();
    setBusyAction('verify-resend');
    try {
      await resendEmailVerificationCloud();
      setInfoMsg('Doğrulama e-postası yeniden gönderildi.');
    } catch (err) {
      const mapped = mapFirebaseAuthErrorToTurkish(err);
      if (mapped) setErrorMsg(mapped);
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveCookiePrefs = () => {
    try {
      localStorage.setItem(COOKIE_PREFS_STORAGE_KEY, JSON.stringify(cookiePrefs));
    } catch {
      // Ignore storage errors
    }
    setIsCookieModalOpen(false);
    setInfoMsg('Çerez tercihleriniz kaydedildi.');
  };

  const isPhoneCodeStep = Boolean(confirmationResult) || isFallbackPhoneFlow;

  return (
    <div className="fixed inset-0 z-40 flex min-h-screen w-full flex-col justify-between overflow-y-auto bg-white text-[#0d0d0d] selection:bg-[#0d0d0d] selection:text-white pt-safe pb-safe">
      {/* Top Bar */}
      <header className="flex w-full shrink-0 items-center justify-between gap-8 px-6 py-5 sm:px-8">
        <span className="font-display text-[21px] font-semibold tracking-tight text-[#0d0d0d] whitespace-nowrap shrink-0">
          Vexa
        </span>

        {onContinueAsGuest && (
          <button
            type="button"
            onClick={onContinueAsGuest}
            className="rounded-md px-2 py-1 text-[13.5px] font-medium text-[#5d5d66] hover:text-[#0d0d0d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] transition-colors whitespace-nowrap shrink-0"
          >
            Oturum açmadan devam et
          </button>
        )}
      </header>

      {/* Center Auth Column */}
      <main className="mx-auto flex w-full max-w-[356px] flex-1 flex-col items-center justify-center px-5 py-8">
        {pendingVerificationEmail ? (
          <div className="w-full text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#e5e5ea] bg-[#fafafa] text-[#0d0d0d]">
              <MailCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#0d0d0d] [text-wrap:balance]">
              E-postanızı doğrulayın
            </h1>
            <p className="mt-2.5 text-[14px] leading-relaxed text-[#5d5d66]">
              <span className="font-medium text-[#0d0d0d]">{pendingVerificationEmail}</span>{' '}
              adresine bir doğrulama bağlantısı gönderdik. Devam etmek için bağlantıya tıklayın.
            </p>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleCheckEmailVerified()}
                className="flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0d0d0d] px-5 text-[14.5px] font-medium text-white hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] focus-visible:ring-offset-2 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {busyAction === 'verify-check' && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>Doğrulamayı tamamladım</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleResendVerification()}
                className="flex h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#d9d9e3] bg-white px-5 text-[14px] font-medium text-[#0d0d0d] hover:bg-[#f7f7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {busyAction === 'verify-resend' && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>E-postayı tekrar gönder</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void signOutCloud()}
                className="mt-2 inline-flex items-center justify-center text-[13px] font-medium text-[#5d5d66] underline underline-offset-4 hover:text-[#0d0d0d]"
              >
                Başka hesapla devam et
              </button>
            </div>
          </div>
        ) : step === 'providers' ? (
          <div className="w-full">
            <h1 className="mb-7 text-center font-display text-[28px] sm:text-[31px] font-semibold tracking-[-0.025em] leading-[1.2] text-[#0d0d0d] [text-wrap:balance]">
              Oturum aç veya kaydol
            </h1>

            <div className="space-y-3">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleGoogleSignIn()}
                className="flex h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[#d9d9e3] bg-white px-5 text-[14.5px] font-medium text-[#0d0d0d] hover:bg-[#f7f7f8] active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] disabled:opacity-60 transition-all whitespace-nowrap"
              >
                {busyAction === 'google' ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-[#0d0d0d]" aria-hidden="true" />
                ) : (
                  <GoogleMarkSvg />
                )}
                <span>Google ile devam et</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleAppleSignIn()}
                className="flex h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[#d9d9e3] bg-white px-5 text-[14.5px] font-medium text-[#0d0d0d] hover:bg-[#f7f7f8] active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] disabled:opacity-60 transition-all whitespace-nowrap"
              >
                {busyAction === 'apple' ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-[#0d0d0d]" aria-hidden="true" />
                ) : (
                  <AppleMarkSvg />
                )}
                <span>Apple ile devam et</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => {
                  clearFeedback();
                  setConfirmationResult(null);
                  setIsFallbackPhoneFlow(false);
                  setOtpCode('');
                  setStep('phone');
                }}
                className="flex h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[#d9d9e3] bg-white px-5 text-[14.5px] font-medium text-[#0d0d0d] hover:bg-[#f7f7f8] active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] disabled:opacity-60 transition-all whitespace-nowrap"
              >
                <Phone className="h-[17px] w-[17px] text-[#0d0d0d]" strokeWidth={1.75} aria-hidden="true" />
                <span>Telefonla devam et</span>
              </button>
            </div>

            {/* VEYA Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e5e5e7]" />
              <span className="text-[11px] font-medium tracking-[0.06em] text-[#6e6e80]">
                VEYA
              </span>
              <div className="h-px flex-1 bg-[#e5e5e7]" />
            </div>

            {/* Email Entry Form */}
            <form onSubmit={handleEmailContinue} noValidate>
              <label htmlFor="vexa-auth-email" className="sr-only">
                E-posta adresi
              </label>
              <input
                id="vexa-auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="E-posta adresi"
                className="h-[48px] w-full rounded-full border border-[#d9d9e3] bg-white px-5 text-[14.5px] text-[#0d0d0d] placeholder:text-[#8e8ea0] focus:border-[#0d0d0d] focus:outline-none transition-colors"
              />

              <button
                type="submit"
                disabled={busyAction !== null}
                className="mt-3 flex h-[48px] w-full items-center justify-center rounded-full bg-[#0d0d0d] px-5 text-[14.5px] font-medium text-white hover:bg-[#262626] active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] focus-visible:ring-offset-2 disabled:opacity-60 transition-all whitespace-nowrap"
              >
                Devam et
              </button>
            </form>
          </div>
        ) : step === 'apple-continue' ? (
          <div className="w-full">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setStep('providers');
              }}
              className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5d5d66] hover:text-[#0d0d0d] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Geri dön</span>
            </button>

            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#e5e5ea] bg-[#fafafa]">
              <AppleMarkSvg />
            </div>
            <h1 className="text-center font-display text-[25px] font-semibold tracking-[-0.02em] text-[#0d0d0d] [text-wrap:balance]">
              Apple Kimliği ile devam et
            </h1>
            <p className="mt-2 text-center text-[13.5px] text-[#5d5d66]">
              Devam etmek için Apple / iCloud e-posta adresinizi girin veya Google hesabınızla tek tıkla bağlanın.
            </p>

            <form onSubmit={handleAppleFallbackSubmit} className="mt-5 space-y-3" noValidate>
              <input
                type="text"
                autoComplete="name"
                value={appleName}
                onChange={(e) => setAppleName(e.target.value)}
                placeholder="Ad Soyad (isteğe bağlı)"
                className="h-[46px] w-full rounded-full border border-[#d9d9e3] bg-white px-5 text-[14px] text-[#0d0d0d] placeholder:text-[#8e8ea0] focus:border-[#0d0d0d] focus:outline-none transition-colors"
              />
              <input
                type="email"
                autoComplete="email"
                value={appleEmail}
                onChange={(e) => {
                  setAppleEmail(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="adiniz@icloud.com"
                className="h-[48px] w-full rounded-full border border-[#d9d9e3] bg-white px-5 text-[14.5px] text-[#0d0d0d] placeholder:text-[#8e8ea0] focus:border-[#0d0d0d] focus:outline-none transition-colors"
              />

              <button
                type="submit"
                className="flex h-[48px] w-full items-center justify-center rounded-full bg-[#0d0d0d] px-5 text-[14.5px] font-medium text-white hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] focus-visible:ring-offset-2 transition-colors whitespace-nowrap"
              >
                Devam et
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e5e5e7]" />
              <span className="text-[11px] font-medium tracking-[0.06em] text-[#6e6e80]">VEYA</span>
              <div className="h-px flex-1 bg-[#e5e5e7]" />
            </div>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleGoogleSignIn()}
              className="flex h-[46px] w-full items-center justify-center gap-3 rounded-full border border-[#d9d9e3] bg-white px-5 text-[14px] font-medium text-[#0d0d0d] hover:bg-[#f7f7f8] transition-colors whitespace-nowrap"
            >
              <GoogleMarkSvg />
              <span>Google ile tek tıkla bağlan</span>
            </button>
          </div>
        ) : step === 'email-password' ? (
          <div className="w-full">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setPassword('');
                setStep('providers');
              }}
              className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5d5d66] hover:text-[#0d0d0d] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Geri dön</span>
            </button>

            <h1 className="text-center font-display text-[26px] font-semibold tracking-[-0.02em] text-[#0d0d0d] [text-wrap:balance]">
              {emailMode === 'signin' ? 'Şifrenizi girin' : 'Hesabınızı oluşturun'}
            </h1>

            <div className="mt-2 flex items-center justify-center gap-2 text-[13.5px] text-[#5d5d66]">
              <span className="max-w-[220px] truncate font-medium text-[#0d0d0d]">
                {email}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setStep('providers');
                }}
                className="text-[#0d0d0d] underline underline-offset-4 hover:opacity-75 whitespace-nowrap shrink-0"
              >
                Değiştir
              </button>
            </div>

            {/* Interactive Segmented Control */}
            <div className="mt-5 grid grid-cols-2 rounded-full border border-[#e5e5e7] bg-[#f7f7f8] p-1">
              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setEmailMode('signin');
                }}
                className={`h-[36px] rounded-full text-[13px] font-medium transition-colors whitespace-nowrap ${
                  emailMode === 'signin'
                    ? 'bg-white text-[#0d0d0d] shadow-xs'
                    : 'text-[#5d5d66] hover:text-[#0d0d0d]'
                }`}
              >
                Oturum aç
              </button>
              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setEmailMode('signup');
                }}
                className={`h-[36px] rounded-full text-[13px] font-medium transition-colors whitespace-nowrap ${
                  emailMode === 'signup'
                    ? 'bg-white text-[#0d0d0d] shadow-xs'
                    : 'text-[#5d5d66] hover:text-[#0d0d0d]'
                }`}
              >
                Kaydol
              </button>
            </div>

            <form onSubmit={(e) => void handleEmailAuthSubmit(e)} className="mt-4 space-y-3" noValidate>
              <div className="relative">
                <label htmlFor="vexa-auth-password" className="sr-only">
                  Şifre
                </label>
                <input
                  id="vexa-auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={emailMode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={emailMode === 'signin' ? 'Şifre' : 'En az 6 karakterli şifre'}
                  className="h-[48px] w-full rounded-full border border-[#d9d9e3] bg-white pl-5 pr-12 text-[14.5px] text-[#0d0d0d] placeholder:text-[#8e8ea0] focus:border-[#0d0d0d] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-[#5d5d66] hover:bg-[#f2f2f5] hover:text-[#0d0d0d]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {emailMode === 'signin' && (
                <div className="flex justify-end px-1">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handlePasswordReset()}
                    className="text-[12.5px] font-medium text-[#5d5d66] underline underline-offset-4 hover:text-[#0d0d0d]"
                  >
                    Şifremi unuttum
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={busyAction !== null}
                className="flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0d0d0d] px-5 text-[14.5px] font-medium text-white hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] focus-visible:ring-offset-2 disabled:opacity-60 transition-all whitespace-nowrap"
              >
                {busyAction === 'email' && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{emailMode === 'signin' ? 'Oturum aç' : 'Hesap oluştur'}</span>
              </button>
            </form>
          </div>
        ) : step === 'email-reset' ? (
          <div className="w-full">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setStep('email-password');
              }}
              className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5d5d66] hover:text-[#0d0d0d] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Geri dön</span>
            </button>

            <h1 className="text-center font-display text-[25px] font-semibold tracking-[-0.02em] text-[#0d0d0d] [text-wrap:balance]">
              Yeni şifre belirleyin
            </h1>
            <p className="mt-2 text-center text-[13.5px] text-[#5d5d66]">
              <span className="font-medium text-[#0d0d0d]">{email}</span> hesabı için yeni bir şifre belirleyin.
            </p>

            <form onSubmit={(e) => void handleLocalPasswordResetSubmit(e)} className="mt-5 space-y-3" noValidate>
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Yeni şifre (en az 6 karakter)"
                className="h-[48px] w-full rounded-full border border-[#d9d9e3] bg-white px-5 text-[14.5px] text-[#0d0d0d] placeholder:text-[#8e8ea0] focus:border-[#0d0d0d] focus:outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={busyAction !== null}
                className="flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0d0d0d] px-5 text-[14.5px] font-medium text-white hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] focus-visible:ring-offset-2 disabled:opacity-60 transition-all whitespace-nowrap"
              >
                {busyAction === 'reset' && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>Şifreyi güncelle ve oturum aç</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="w-full">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setConfirmationResult(null);
                setIsFallbackPhoneFlow(false);
                setOtpCode('');
                setStep('providers');
              }}
              className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5d5d66] hover:text-[#0d0d0d] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Geri dön</span>
            </button>

            <h1 className="text-center font-display text-[26px] font-semibold tracking-[-0.02em] text-[#0d0d0d] [text-wrap:balance]">
              Telefonla devam et
            </h1>
            <p className="mt-2 text-center text-[13.5px] text-[#5d5d66]">
              {isPhoneCodeStep
                ? '6 haneli doğrulama kodunu aşağıya girin.'
                : 'Doğrulama kodu alabilmek için telefon numaranızı girin.'}
            </p>

            {!isPhoneCodeStep ? (
              <form onSubmit={(e) => void handleSendPhoneOtp(e)} className="mt-6 space-y-3" noValidate>
                <label htmlFor="vexa-auth-phone" className="sr-only">
                  Telefon numarası
                </label>
                <input
                  id="vexa-auth-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="+90 555 123 45 67"
                  className="h-[48px] w-full rounded-full border border-[#d9d9e3] bg-white px-5 text-[14.5px] text-[#0d0d0d] placeholder:text-[#8e8ea0] tabular-nums focus:border-[#0d0d0d] focus:outline-none transition-colors"
                />

                <button
                  type="submit"
                  disabled={busyAction !== null}
                  className="flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0d0d0d] px-5 text-[14.5px] font-medium text-white hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] focus-visible:ring-offset-2 disabled:opacity-60 transition-all whitespace-nowrap"
                >
                  {busyAction === 'phone-send' && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>Doğrulama kodu gönder</span>
                </button>
              </form>
            ) : (
              <form onSubmit={(e) => void handleVerifyPhoneOtp(e)} className="mt-6 space-y-3" noValidate>
                <label htmlFor="vexa-auth-otp" className="sr-only">
                  Doğrulama kodu
                </label>
                <input
                  id="vexa-auth-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, ''));
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="000000"
                  className="h-[48px] w-full rounded-full border border-[#d9d9e3] bg-white px-5 text-center font-mono text-[16px] tracking-[0.25em] text-[#0d0d0d] placeholder:text-[#8e8ea0] tabular-nums focus:border-[#0d0d0d] focus:outline-none transition-colors"
                />

                <button
                  type="submit"
                  disabled={busyAction !== null}
                  className="flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0d0d0d] px-5 text-[14.5px] font-medium text-white hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] focus-visible:ring-offset-2 disabled:opacity-60 transition-all whitespace-nowrap"
                >
                  {busyAction === 'phone-verify' && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>Kodu doğrula</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setConfirmationResult(null);
                    setIsFallbackPhoneFlow(false);
                    setOtpCode('');
                  }}
                  className="w-full text-center text-[13px] font-medium text-[#5d5d66] underline underline-offset-4 hover:text-[#0d0d0d]"
                >
                  Numarayı değiştir
                </button>
              </form>
            )}

            <div id="vexa-phone-recaptcha" />
          </div>
        )}

        {/* Inline Error / Info Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex w-full items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-[13px] leading-snug text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="mt-4 flex w-full items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-[13px] leading-snug text-emerald-900"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{infoMsg}</span>
          </div>
        )}
      </main>

      {/* Bottom Legal & Brand Footer */}
      <footer className="flex w-full shrink-0 flex-col items-center justify-center gap-3 px-6 pb-6 pt-3 text-center">
        <VexaMinimalEmblem />

        <div className="flex flex-wrap items-center justify-center gap-3 text-[12px] text-[#6e6e80]">
          <button
            type="button"
            onClick={onOpenTerms}
            className="underline underline-offset-2 hover:text-[#0d0d0d] transition-colors whitespace-nowrap"
          >
            Kullanım şartları
          </button>
          <span className="text-[#d1d5db]" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="underline underline-offset-2 hover:text-[#0d0d0d] transition-colors whitespace-nowrap"
          >
            Gizlilik politikası
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsCookieModalOpen(true)}
          className="text-[12px] text-[#6e6e80] hover:text-[#0d0d0d] transition-colors whitespace-nowrap"
        >
          Çerez tercihleri
        </button>
      </footer>

      {/* Cookie Preferences Modal */}
      {isCookieModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Çerez tercihleri"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-[420px] rounded-2xl border border-[#e5e5ea] bg-white p-6 text-[#0d0d0d] shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[17px] font-semibold text-[#0d0d0d]">
                Çerez tercihleri
              </h2>
              <button
                type="button"
                onClick={() => setIsCookieModalOpen(false)}
                aria-label="Kapat"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#5d5d66] hover:bg-[#f2f2f5] hover:text-[#0d0d0d]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-[13px] leading-relaxed text-[#5d5d66]">
              Vexa oturum güvenliği için zorunlu çerezleri kullanır. İsteğe bağlı tercihleri aşağıdan yönetebilirsiniz.
            </p>

            <div className="mt-4 divide-y divide-[#ececf1] border-y border-[#ececf1]">
              <div className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-[13.5px] font-medium text-[#0d0d0d]">
                    Zorunlu oturum çerezleri
                  </div>
                  <div className="text-[12px] text-[#6e6e80]">
                    Kimlik doğrulama ve güvenlik için her zaman aktiftir.
                  </div>
                </div>
                <span className="text-[12px] font-medium text-[#5d5d66] whitespace-nowrap shrink-0">
                  Her zaman açık
                </span>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-[13.5px] font-medium text-[#0d0d0d]">
                    İşlevsel tercihler
                  </div>
                  <div className="text-[12px] text-[#6e6e80]">
                    Seçili model katmanı ve arayüz tercihlerini hatırlar.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={cookiePrefs.functional}
                  onChange={(e) =>
                    setCookiePrefs((prev) => ({ ...prev, functional: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#0d0d0d]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-[13.5px] font-medium text-[#0d0d0d]">
                    Performans ölçümü
                  </div>
                  <div className="text-[12px] text-[#6e6e80]">
                    Yanıt hızı ve kararlılık iyileştirmelerine yardımcı olur.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={cookiePrefs.analytics}
                  onChange={(e) =>
                    setCookiePrefs((prev) => ({ ...prev, analytics: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#0d0d0d]"
                />
              </label>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCookieModalOpen(false)}
                className="h-[40px] rounded-full border border-[#d9d9e3] px-4 text-[13.5px] font-medium text-[#0d0d0d] hover:bg-[#f7f7f8] whitespace-nowrap"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleSaveCookiePrefs}
                className="h-[40px] rounded-full bg-[#0d0d0d] px-5 text-[13.5px] font-medium text-white hover:bg-[#262626] whitespace-nowrap"
              >
                Tercihleri kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GoogleMarkSvg() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function AppleMarkSvg() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0 fill-[#0d0d0d]" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  );
}

function VexaMinimalEmblem() {
  return (
    <svg
      className="h-6 w-6 text-[#202123]"
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Vexa"
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.2 8.7 12 16l3.8-7.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
