import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_KEYBOARD_SHORTCUTS,
  SHORTCUT_CATEGORIES,
  clearConflictingBindings,
  createDefaultKeyboardShortcutsState,
  filterKeyboardShortcutSections,
  findShortcutConflicts,
  formatShortcutFromKeyEvent,
  hasCustomKeyboardShortcuts,
  matchesKeyEventToBindings,
  removeShortcutBinding,
  setShortcutBinding,
  shouldSubmitMessageOnEnter,
} from './keyboardShortcuts';

test('default keyboard shortcuts cover all 7 categories without external brand leaks', () => {
  assert.equal(SHORTCUT_CATEGORIES.length, 7);
  const categoryIds = new Set(DEFAULT_KEYBOARD_SHORTCUTS.map((s) => s.category));
  for (const cat of SHORTCUT_CATEGORIES) {
    assert.equal(categoryIds.has(cat.id), true, `Missing category: ${cat.id}`);
  }

  for (const item of DEFAULT_KEYBOARD_SHORTCUTS) {
    assert.equal(/chatgpt|openai/i.test(item.label), false, `Brand leak in ${item.label}`);
    assert.equal(/chatgpt|openai/i.test(item.description), false, `Brand leak in ${item.description}`);
  }

  const canvasPrompt = DEFAULT_KEYBOARD_SHORTCUTS.find((s) => s.id === 'canvas-ask-ai');
  assert.ok(canvasPrompt);
  assert.equal(canvasPrompt.label, "Kanvas: Vexa'ya sor");
  assert.deepEqual(canvasPrompt.defaultBindings, ['/', 'Shift+?']);
});

test('filterKeyboardShortcutSections handles category tabs, Send row, and Turkish search queries', () => {
  const defaults = createDefaultKeyboardShortcutsState();

  const allSections = filterKeyboardShortcutSections('all', '', defaults.bindingsById);
  assert.equal(allSections.length, 7);
  assert.equal(allSections[0].id, 'sohbet');
  assert.equal(allSections[0].includeSendMessageRow, true);

  const codingOnly = filterKeyboardShortcutSections('kodlama', '', defaults.bindingsById);
  assert.equal(codingOnly.length, 1);
  assert.equal(codingOnly[0].id, 'kodlama');
  assert.equal(codingOnly[0].includeSendMessageRow, false);
  assert.equal(codingOnly[0].items.some((i) => i.id === 'env-action-9'), true);

  const searchByKey = filterKeyboardShortcutSections('all', 'Ctrl+K', defaults.bindingsById);
  const matchedIds = searchByKey.flatMap((s) => s.items.map((i) => i.id));
  assert.equal(matchedIds.includes('switch-chat'), true);
  assert.equal(matchedIds.includes('sheet-link'), true);
  assert.equal(matchedIds.includes('slide-link'), true);

  const searchTurkish = filterKeyboardShortcutSections('all', 'Akıl yürütme', defaults.bindingsById);
  assert.equal(searchTurkish.length, 1);
  assert.equal(searchTurkish[0].items.length, 5);
});

test('formatShortcutFromKeyEvent normalizes combos and ignores bare modifier presses', () => {
  assert.equal(
    formatShortcutFromKeyEvent({
      key: 'Control',
      ctrlKey: true,
      altKey: false,
      shiftKey: false,
      metaKey: false,
    }),
    null
  );

  assert.equal(
    formatShortcutFromKeyEvent({
      key: 'o',
      ctrlKey: true,
      altKey: false,
      shiftKey: true,
      metaKey: false,
    }),
    'Ctrl+Shift+O'
  );

  assert.equal(
    formatShortcutFromKeyEvent({
      key: 'Enter',
      ctrlKey: true,
      altKey: false,
      shiftKey: false,
      metaKey: false,
    }),
    'Ctrl+↵'
  );

  assert.equal(
    formatShortcutFromKeyEvent({
      key: 'Escape',
      ctrlKey: false,
      altKey: false,
      shiftKey: true,
      metaKey: false,
    }),
    'Shift+Esc'
  );
});

test('editing, clearing, conflict detection, and customization tracking work accurately', () => {
  let state = createDefaultKeyboardShortcutsState();
  assert.equal(hasCustomKeyboardShortcuts(state), false);

  state = setShortcutBinding(state, 'branch-chat', 0, 'Ctrl+Shift+B');
  assert.deepEqual(state.bindingsById['branch-chat'], ['Ctrl+Shift+B']);
  assert.equal(hasCustomKeyboardShortcuts(state), true);

  const conflicts = findShortcutConflicts('Ctrl+K', state.bindingsById, 'branch-chat');
  assert.equal(conflicts.length >= 1, true);
  assert.equal(conflicts.some((c) => c.shortcutId === 'switch-chat'), true);

  state = setShortcutBinding(state, 'branch-chat', 0, 'Ctrl+K');
  state = clearConflictingBindings(state, 'Ctrl+K', 'branch-chat');
  assert.deepEqual(state.bindingsById['branch-chat'], ['Ctrl+K']);
  assert.deepEqual(state.bindingsById['switch-chat'], []);

  state = removeShortcutBinding(state, 'delete-chat', 1);
  assert.deepEqual(state.bindingsById['delete-chat'], ['Ctrl+Shift+Delete']);

  assert.equal(
    matchesKeyEventToBindings(
      { key: 'o', ctrlKey: true, altKey: false, shiftKey: true, metaKey: false },
      state.bindingsById['new-chat']
    ),
    true
  );

  assert.equal(
    shouldSubmitMessageOnEnter({
      sendMessageKey: 'enter',
      text: 'tek satır',
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
    }),
    true
  );
  assert.equal(
    shouldSubmitMessageOnEnter({
      sendMessageKey: 'multiline_ctrl_enter',
      text: 'tek satır',
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
    }),
    true
  );
  assert.equal(
    shouldSubmitMessageOnEnter({
      sendMessageKey: 'multiline_ctrl_enter',
      text: 'birinci satır\nikinci satır',
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
    }),
    false
  );
  assert.equal(
    shouldSubmitMessageOnEnter({
      sendMessageKey: 'multiline_ctrl_enter',
      text: 'birinci satır\nikinci satır',
      shiftKey: false,
      ctrlKey: true,
      metaKey: false,
    }),
    true
  );
  assert.equal(
    shouldSubmitMessageOnEnter({
      sendMessageKey: 'ctrl_enter',
      text: 'tek satır',
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
    }),
    false
  );
});
