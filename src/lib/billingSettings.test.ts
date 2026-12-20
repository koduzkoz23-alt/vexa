import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BILLING_COUNTRIES,
  DEFAULT_BILLING_STATE,
  addCardPaymentMethod,
  addExpressWalletMethod,
  buildInvoiceDocumentText,
  detectCardBrand,
  formatCardNumberInput,
  formatExpiryInput,
  normalizeBillingSettings,
  removePaymentMethod,
  setDefaultPaymentMethod,
  updateBillingProfile,
  validateCardForm,
} from './billingSettings.ts';

test('billing defaults, country catalog, and text avoid brand leaks', () => {
  assert.ok(BILLING_COUNTRIES.includes('Türkiye'));
  assert.ok(BILLING_COUNTRIES.includes('Tunus'));
  assert.ok(BILLING_COUNTRIES.includes('Uruguay'));
  assert.ok(BILLING_COUNTRIES.length >= 60);

  assert.equal(DEFAULT_BILLING_STATE.paymentMethods[0].last4, '7316');
  assert.equal(DEFAULT_BILLING_STATE.transactions.length, 2);

  const serialized = JSON.stringify(DEFAULT_BILLING_STATE);
  assert.doesNotMatch(serialized, /ChatGPT|OpenAI/i);
});

test('card brand detection, formatting, and validation store masked last4 only', () => {
  assert.equal(detectCardBrand('4111 1111').brand, 'visa');
  assert.equal(detectCardBrand('5500 0000').brand, 'mastercard');
  assert.equal(detectCardBrand('6011 0000').brand, 'discover');
  assert.equal(detectCardBrand('3782 8200').brand, 'amex');

  assert.equal(formatCardNumberInput('4111222233334444'), '4111 2222 3333 4444');
  assert.equal(formatExpiryInput('0928'), '09 / 28');

  const invalid = validateCardForm({
    cardNumber: '4111',
    expiry: '13/28',
    cvc: '12',
    fullName: '',
    country: 'Türkiye',
    address: '',
  });
  assert.equal(invalid.ok, false);

  const valid = validateCardForm({
    cardNumber: '4111 2222 3333 9876',
    expiry: '11 / 29',
    cvc: '456',
    fullName: 'Deniz Kaya',
    country: 'Türkiye',
    address: 'Atatürk Mah. No: 10',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.brand, 'visa');
    assert.equal(valid.last4, '9876');
    const next = addCardPaymentMethod(DEFAULT_BILLING_STATE, valid);
    assert.equal(next.paymentMethods.length, 2);
    assert.equal('cardNumber' in next.paymentMethods[1], false);
    assert.equal('cvc' in next.paymentMethods[1], false);
  }
});

test('payment method defaults, removal, profile update, and invoice export work properly', () => {
  let state = normalizeBillingSettings(null);
  state = addExpressWalletMethod(state, 'apple_pay');
  assert.equal(state.paymentMethods.length, 2);

  const applePayId = state.paymentMethods[1].id;
  state = setDefaultPaymentMethod(state, applePayId);
  assert.equal(state.paymentMethods.find((m) => m.id === applePayId)?.isDefault, true);
  assert.equal(state.paymentMethods[0].isDefault, false);

  state = removePaymentMethod(state, applePayId);
  assert.equal(state.paymentMethods.length, 1);
  assert.equal(state.paymentMethods[0].isDefault, true);

  state = updateBillingProfile(state, {
    email: 'yeni@vexa.ai',
    name: 'Ada Yılmaz',
    addressLine: 'Yıldız Cad. No: 5',
    cityPostal: 'Beşiktaş, İstanbul, 34349',
    country: 'Türkiye',
  });
  assert.equal(state.profile.email, 'yeni@vexa.ai');
  assert.equal(state.profile.name, 'Ada Yılmaz');

  const doc = buildInvoiceDocumentText(state.transactions[1], state.profile, 'receipt');
  assert.match(doc, /VEXA — ÖDEME MAKBUZU/);
  assert.match(doc, /Ada Yılmaz/);
  assert.doesNotMatch(doc, /ChatGPT|OpenAI/i);
});
