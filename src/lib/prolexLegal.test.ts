import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildLegalResearchPrompt,
  buildUyapUdfXmlBlob,
  buildWordDocBlob,
  calculateLegalDeadline,
  calculateLitigationCosts,
} from './prolexLegal.ts';

test('calculateLegalDeadline extends HMK istinaf during adli tatil to September 7+', () => {
  const res = calculateLegalDeadline('2026-07-15', 'hmk-istinaf');
  assert.ok(res);
  assert.equal(res.extendedByAdliTatil, true);
  // 2026-09-07 is Monday
  assert.equal(res.finalExpiryDateIso, '2026-09-07');
});

test('calculateLegalDeadline does NOT pause Icra objection during adli tatil and skips weekends', () => {
  // 2026-08-01 Saturday + 7 days = 2026-08-08 Saturday -> moves to Monday 2026-08-10
  const res = calculateLegalDeadline('2026-08-01', 'iik-itiraz');
  assert.ok(res);
  assert.equal(res.extendedByAdliTatil, false);
  assert.equal(res.extendedByHolidayOrWeekend, true);
  assert.equal(res.finalExpiryDateIso, '2026-08-10');
});

test('calculateLitigationCosts computes proportional decision fee and quarter advance', () => {
  const res = calculateLitigationCosts(100_000, 'asliye-hukuk');
  assert.equal(res.nispiKararIlamHarci, 6831);
  assert.equal(res.pesinHarcCeyrek, 1707.75);
  assert.equal(res.tahminiVekaletUcreti, 30_000);
});

test('buildWordDocBlob and buildUyapUdfXmlBlob produce valid UTF-8 legal exports', async () => {
  const docBlob = buildWordDocBlob('SULH HUKUK MAHKEMESİ', 'DAVACI: Ahmet Yılmaz\n\nTalep metni.');
  const docText = await docBlob.text();
  assert.match(docText, /SULH HUKUK MAHKEMESİ/);
  assert.match(docText, /Times New Roman/);

  const udfBlob = buildUyapUdfXmlBlob('Satır 1\nSatır 2');
  const udfText = await udfBlob.text();
  assert.match(udfText, /<template format_id="1\.8">/);
  assert.match(udfText, /Satır 1/);

  const prompt = buildLegalResearchPrompt('Tahliye süresi');
  assert.match(prompt, /Türk mevzuatı/);
});
