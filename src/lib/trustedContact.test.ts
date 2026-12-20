import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTrustedContactRecord,
  INVITE_EXPIRY_MS,
  TRUSTED_CONTACT_DISCLOSURES,
  TRUSTED_CONTACT_FAQS,
  TRUSTED_CONTACT_GUIDE_TOC,
  validateTrustedContactInput,
} from './trustedContact.ts';

test('validateTrustedContactInput validates name, email, phone, and 18+ consent', () => {
  assert.equal(
    validateTrustedContactInput({
      name: 'A',
      email: 'ali@example.com',
      consentAccepted: true,
    }).valid,
    false
  );

  assert.equal(
    validateTrustedContactInput({
      name: 'Ali Yılmaz',
      email: 'gecersiz-mail',
      consentAccepted: true,
    }).valid,
    false
  );

  assert.equal(
    validateTrustedContactInput({
      name: 'Ali Yılmaz',
      email: 'ali@example.com',
      phone: '123',
      consentAccepted: true,
    }).valid,
    false
  );

  assert.equal(
    validateTrustedContactInput({
      name: 'Ali Yılmaz',
      email: 'ali@example.com',
      phone: '+90 555 123 4567',
      consentAccepted: false,
    }).valid,
    false
  );

  assert.equal(
    validateTrustedContactInput({
      name: 'Ali Yılmaz',
      email: 'ali@example.com',
      phone: '',
      consentAccepted: true,
    }).valid,
    true
  );
});

test('createTrustedContactRecord initializes pending_invite with 7-day expiry', () => {
  const now = 1_700_000_000_000;
  const rec = createTrustedContactRecord(
    {
      name: '  Zeynep Kaya  ',
      email: ' zeynep@example.com ',
      phone: ' +90 555 222 3344 ',
      consentAccepted: true,
    },
    now
  );

  assert.equal(rec.name, 'Zeynep Kaya');
  assert.equal(rec.email, 'zeynep@example.com');
  assert.equal(rec.phone, '+90 555 222 3344');
  assert.equal(rec.status, 'pending_invite');
  assert.equal(rec.expiresAt, now + INVITE_EXPIRY_MS);
});

test('Trusted contact Help Center data defines all sections and avoids brand leaks', () => {
  assert.equal(TRUSTED_CONTACT_GUIDE_TOC.length, 5);
  assert.equal(TRUSTED_CONTACT_DISCLOSURES.length, 4);
  assert.ok(TRUSTED_CONTACT_FAQS.length >= 4);

  const serialized = JSON.stringify({
    toc: TRUSTED_CONTACT_GUIDE_TOC,
    disclosures: TRUSTED_CONTACT_DISCLOSURES,
    faqs: TRUSTED_CONTACT_FAQS,
  });
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
});
