import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_COUNTRY_CALLING_CODES,
  filterCountryCallingCodes,
  getCountryCallingCodeByIso,
} from './countryCallingCodes.ts';
import {
  createFamilyMemberLink,
  PARENTAL_CONTROL_CAPABILITIES,
  PARENTAL_GUIDE_FAQS,
  PARENTAL_GUIDE_TOC,
  validateFamilyInvite,
} from './parentalControls.ts';

test('ALL_COUNTRY_CALLING_CODES provides global country coverage and searchable dial codes', () => {
  assert.ok(ALL_COUNTRY_CALLING_CODES.length >= 200);
  assert.equal(getCountryCallingCodeByIso('TR').dialCode, '+90');
  assert.equal(getCountryCallingCodeByIso('US').dialCode, '+1');
  assert.equal(getCountryCallingCodeByIso('DE').dialCode, '+49');
  assert.equal(getCountryCallingCodeByIso('JP').dialCode, '+81');

  const trMatches = filterCountryCallingCodes('Türkiye');
  assert.ok(trMatches.some((c) => c.iso === 'TR' && c.dialCode === '+90'));

  const dialMatches = filterCountryCallingCodes('+994');
  assert.ok(dialMatches.some((c) => c.iso === 'AZ'));
});

test('validateFamilyInvite and createFamilyMemberLink support both email and phone invites', () => {
  assert.equal(
    validateFamilyInvite({
      contactMethod: 'email',
      emailValue: 'veli@example.com',
      phoneValue: '',
      dialCode: '+90',
      role: null,
    }).valid,
    false
  );

  assert.equal(
    validateFamilyInvite({
      contactMethod: 'email',
      emailValue: 'gecersiz',
      phoneValue: '',
      dialCode: '+90',
      role: 'parent',
    }).valid,
    false
  );

  assert.equal(
    validateFamilyInvite({
      contactMethod: 'phone',
      emailValue: '',
      phoneValue: '123',
      dialCode: '+90',
      role: 'child',
    }).valid,
    false
  );

  const phoneInvite = createFamilyMemberLink(
    {
      role: 'child',
      contactMethod: 'phone',
      emailValue: '',
      phoneValue: '555 123 45 67',
      countryIso: 'TR',
      dialCode: '+90',
    },
    1_700_000_000_000
  );
  assert.equal(phoneInvite.contactValue, '+90 555 123 45 67');
  assert.equal(phoneInvite.role, 'child');
  assert.equal(phoneInvite.status, 'pending');
  assert.equal(phoneInvite.controls.reduceSensitiveContent, true);
});

test('Parental controls Help Center data contains all sections and zero third-party brand leaks', () => {
  assert.equal(PARENTAL_GUIDE_TOC.length, 6);
  assert.equal(PARENTAL_CONTROL_CAPABILITIES.length, 4);
  assert.ok(PARENTAL_GUIDE_FAQS.length >= 4);

  const serialized = JSON.stringify({
    toc: PARENTAL_GUIDE_TOC,
    caps: PARENTAL_CONTROL_CAPABILITIES,
    faqs: PARENTAL_GUIDE_FAQS,
  });
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
});
