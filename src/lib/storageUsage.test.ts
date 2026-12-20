import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStorageBreakdown,
  formatStorageSizeTr,
  getStorageQuotaBytes,
} from './storageUsage.ts';

test('getStorageQuotaBytes returns 512 MB for free plan and scaled quotas for paid tiers', () => {
  assert.equal(getStorageQuotaBytes('free'), 512 * 1024 * 1024);
  assert.equal(formatStorageSizeTr(getStorageQuotaBytes('free')), '512 MB');
  assert.equal(formatStorageSizeTr(getStorageQuotaBytes('pro')), '20 GB');
});

test('formatStorageSizeTr formats zero, KB, and fractional MB in Turkish locale', () => {
  assert.equal(formatStorageSizeTr(0), '0 B');
  assert.equal(formatStorageSizeTr(Math.round(1.85 * 1024 * 1024)), '1,85 MB');
  assert.equal(formatStorageSizeTr(Math.round(13.1 * 1024 * 1024)), '13,1 MB');
});

test('buildStorageBreakdown separates files and images across library and chats', () => {
  const summary = buildStorageBreakdown({
    plan: 'free',
    libraryFiles: [
      {
        id: 'f1',
        name: 'rapor.pdf',
        mimeType: 'application/pdf',
        size: 1024 * 1024,
        createdAt: 1000,
      },
    ],
    referencePhotos: [
      {
        id: 'p1',
        name: 'nebula.png',
        mimeType: 'image/png',
        previewUrl: 'data:image/png;base64,AA==',
        base64Data: 'AA==',
        size: 2 * 1024 * 1024,
      },
    ],
    conversations: [
      {
        id: 'c1',
        title: 'Gökada Analizi',
        createdAt: 1000,
        updatedAt: 2000,
        messages: [
          {
            id: 'm1',
            role: 'user',
            content: 'Ekteki tabloya bak',
            createdAt: 1500,
            attachments: [
              {
                id: 'a1',
                name: 'veriler.csv',
                mimeType: 'text/csv',
                size: 512 * 1024,
                kind: 'file',
              },
            ],
          },
        ],
      },
    ],
  });

  assert.equal(summary.files.length, 2);
  assert.equal(summary.images.length, 1);
  assert.equal(summary.fileBytes, 1024 * 1024 + 512 * 1024);
  assert.equal(summary.imageBytes, 2 * 1024 * 1024);
  assert.equal(summary.usedBytes, 3 * 1024 * 1024 + 512 * 1024);
});
