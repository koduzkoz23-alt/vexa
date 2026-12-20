import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_SIDEBAR_PREFS,
  getOverflowSidebarItems,
  getPinnedSidebarItems,
  normalizeSidebarPrefs,
  reorderSidebarTopItems,
  toggleSidebarTopItem,
} from './sidebarPrefs.ts';

test('normalizeSidebarPrefs preserves legacy defaults and fills missing items', () => {
  const normalized = normalizeSidebarPrefs({
    showImages: false,
    showLibrary: true,
    showPlugins: true,
  });

  assert.equal(normalized.showImages, false);
  assert.equal(normalized.showSchedules, false);
  assert.equal(normalized.showMaps, false);
  assert.deepEqual(normalized.itemOrder, [
    'images',
    'library',
    'plugins',
    'schedules',
    'maps',
  ]);
});

test('getPinnedSidebarItems and getOverflowSidebarItems partition top items cleanly', () => {
  const pinned = getPinnedSidebarItems(DEFAULT_SIDEBAR_PREFS).map((i) => i.id);
  const overflow = getOverflowSidebarItems(DEFAULT_SIDEBAR_PREFS).map((i) => i.id);

  assert.deepEqual(pinned, ['images', 'library', 'plugins']);
  assert.deepEqual(overflow, ['schedules', 'maps']);
});

test('toggleSidebarTopItem pins Haritalar into sidebar and removes it from Daha fazla', () => {
  const updated = toggleSidebarTopItem(DEFAULT_SIDEBAR_PREFS, 'maps');
  const pinned = getPinnedSidebarItems(updated).map((i) => i.id);
  const overflow = getOverflowSidebarItems(updated).map((i) => i.id);

  assert.deepEqual(pinned, ['images', 'library', 'plugins', 'maps']);
  assert.deepEqual(overflow, ['schedules']);
});

test('reorderSidebarTopItems moves items cleanly without duplicates', () => {
  const reordered = reorderSidebarTopItems(
    ['images', 'library', 'plugins', 'schedules', 'maps'],
    'maps',
    'images'
  );
  assert.deepEqual(reordered, ['maps', 'images', 'library', 'plugins', 'schedules']);
});
