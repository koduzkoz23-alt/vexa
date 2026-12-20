import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateEmailFallback,
  clearActiveLocalSession,
  issuePhoneOtpFallback,
  loadActiveLocalSession,
  normalizePhoneE164,
  signInAppleFallback,
  updateEmailPasswordFallback,
  verifyPhoneOtpFallback,
} from './localAuthSession.ts';

function installMockWebStorage() {
  const localMap = new Map<string, string>();
  const sessionMap = new Map<string, string>();

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => localMap.get(k) ?? null,
      setItem: (k: string, v: string) => localMap.set(k, v),
      removeItem: (k: string) => localMap.delete(k),
    },
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => sessionMap.get(k) ?? null,
      setItem: (k: string, v: string) => sessionMap.set(k, v),
      removeItem: (k: string) => sessionMap.delete(k),
    },
  });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      dispatchEvent: () => true,
    },
  });
  if (typeof globalThis.CustomEvent === 'undefined') {
    Object.defineProperty(globalThis, 'CustomEvent', {
      configurable: true,
      value: class CustomEvent {
        type: string;
        constructor(type: string) {
          this.type = type;
        }
      },
    });
  }
}

test('Email signup, signin, password mismatch, and password reset work smoothly', async () => {
  installMockWebStorage();

  const signupRes = await authenticateEmailFallback('test@vexa.ai', 'secret123', 'signup');
  assert.equal(signupRes.ok, true);
  if (signupRes.ok) {
    assert.equal(signupRes.session.email, 'test@vexa.ai');
  }
  assert.equal(loadActiveLocalSession()?.email, 'test@vexa.ai');

  clearActiveLocalSession();
  assert.equal(loadActiveLocalSession(), null);

  const wrongPw = await authenticateEmailFallback('test@vexa.ai', 'wrongpass', 'signin');
  assert.equal(wrongPw.ok, false);

  const validLogin = await authenticateEmailFallback('test@vexa.ai', 'secret123', 'signin');
  assert.equal(validLogin.ok, true);

  const resetRes = await updateEmailPasswordFallback('test@vexa.ai', 'newpass999');
  assert.equal(resetRes.ok, true);

  const loginNewPw = await authenticateEmailFallback('test@vexa.ai', 'newpass999', 'signin');
  assert.equal(loginNewPw.ok, true);
});

test('Phone OTP issues 6-digit code and verifies cleanly, Apple fallback creates session', () => {
  installMockWebStorage();

  assert.equal(normalizePhoneE164('0555 123 45 67'), '+905551234567');
  const otp = issuePhoneOtpFallback('0555 123 45 67');
  assert.equal(otp.ok, true);
  if (!otp.ok) return;

  assert.equal(otp.code.length, 6);
  const bad = verifyPhoneOtpFallback('0555 123 45 67', '000000');
  if (otp.code !== '000000') {
    assert.equal(bad.ok, false);
  }

  const good = verifyPhoneOtpFallback('0555 123 45 67', otp.code);
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.session.provider, 'phone');
    assert.equal(good.session.phone, '+905551234567');
  }

  const apple = signInAppleFallback('user@icloud.com', 'Ada');
  assert.equal(apple.ok, true);
  if (apple.ok) {
    assert.equal(apple.session.provider, 'apple');
    assert.equal(apple.session.displayName, 'Ada');
  }
});
