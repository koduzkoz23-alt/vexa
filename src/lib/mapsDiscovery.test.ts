import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAP_DISCOVERY_IDEAS,
  formatRatingTr,
  isQuotaOrRateLimitError,
  normalizeGooglePlaceResult,
} from './mapsDiscovery.ts';

test('MAP_DISCOVERY_IDEAS contains all 9 Turkish discovery cards with zero prohibited branding', () => {
  assert.equal(MAP_DISCOVERY_IDEAS.length, 9);
  for (const item of MAP_DISCOVERY_IDEAS) {
    assert.ok(item.title.trim().length > 0);
    assert.ok(item.searchQuery.trim().length > 0);
    assert.ok(!/chatgpt|openai/i.test(item.title));
    assert.ok(!/chatgpt|openai/i.test(item.searchQuery));
  }
});

test('formatRatingTr formats ratings using Turkish comma notation', () => {
  assert.equal(formatRatingTr(4.5), '4,5');
  assert.equal(formatRatingTr(5), '5,0');
  assert.equal(formatRatingTr(undefined), null);
});

test('isQuotaOrRateLimitError detects 429 and quota errors accurately', () => {
  assert.equal(isQuotaOrRateLimitError(new Error('HTTP 429 RESOURCE_EXHAUSTED')), true);
  assert.equal(isQuotaOrRateLimitError('OVER_QUERY_LIMIT'), true);
  assert.equal(isQuotaOrRateLimitError(new Error('Network offline')), false);
});

test('normalizeGooglePlaceResult extracts Places API (New) fields safely', () => {
  const normalized = normalizeGooglePlaceResult({
    id: 'place-123',
    displayName: 'Tarihi Çınar Cafe',
    rating: 4.7,
    primaryTypeDisplayName: 'Kafe',
    formattedAddress: 'Osmangazi, Bursa',
    location: {
      lat: () => 40.1885,
      lng: () => 29.061,
    },
    regularOpeningHours: { openNow: true },
    photos: [{ getURI: () => 'https://example.com/photo.jpg' }],
    googleMapsURI: 'https://maps.google.com/?cid=123',
  });

  assert.ok(normalized);
  assert.equal(normalized?.displayName, 'Tarihi Çınar Cafe');
  assert.equal(normalized?.rating, 4.7);
  assert.equal(normalized?.categoryLabel, 'Kafe');
  assert.equal(normalized?.isOpenNow, true);
  assert.equal(normalized?.photoUri, 'https://example.com/photo.jpg');
});
