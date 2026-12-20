import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_MASCOTS,
  MASCOT_ACCESSORY_OPTIONS,
  MASCOT_COLOR_PALETTES,
  MASCOT_EXPRESSION_OPTIONS,
  addCustomMascotToState,
  createCustomMascotItem,
  createDefaultMascotsState,
  normalizeGeneratedMascotDesign,
  removeCustomMascotFromState,
  resolveSelectedMascot,
  sanitizeHexColor,
  suggestMascotArchetypeFromPrompt,
} from './mascots';

test('BUILTIN_MASCOTS defines all 9 companions with clean Vexa branding', () => {
  assert.equal(BUILTIN_MASCOTS.length, 9);
  const expectedIds = [
    'kozmos',
    'dewey',
    'fireball',
    'hoots',
    'rocky',
    'seedy',
    'stacky',
    'bsod',
    'null-signal',
  ];
  assert.deepEqual(
    BUILTIN_MASCOTS.map((m) => m.id),
    expectedIds
  );

  for (const mascot of BUILTIN_MASCOTS) {
    assert.equal(/chatgpt|openai|codex/i.test(mascot.name), false, mascot.name);
    assert.equal(/chatgpt|openai|codex/i.test(mascot.tagline), false, mascot.tagline);
  }

  assert.ok(MASCOT_ACCESSORY_OPTIONS.length >= 6);
  assert.ok(MASCOT_EXPRESSION_OPTIONS.length === 4);
  assert.ok(MASCOT_COLOR_PALETTES.length >= 5);
});

test('default state uses none (Maskotu gösterme) and resolves selected mascots accurately', () => {
  const state = createDefaultMascotsState();
  assert.equal(state.selectedMascotId, 'none');
  assert.equal(resolveSelectedMascot(state), null);

  const withHoots = { ...state, selectedMascotId: 'hoots' };
  const resolved = resolveSelectedMascot(withHoots);
  assert.ok(resolved);
  assert.equal(resolved.name, 'Hoots');
});

test('normalizeGeneratedMascotDesign validates colors, archetypes, accessories, and expressions', () => {
  assert.equal(sanitizeHexColor('#8B5CF6', '#3B82F6'), '#8B5CF6');
  assert.equal(sanitizeHexColor('not-a-color', '#3B82F6'), '#3B82F6');

  const normalized = normalizeGeneratedMascotDesign(
    {
      name: 'Nebula Puhu',
      tagline: 'Yıldız atlasında yolunu aydınlatır.',
      greeting: 'Bugün hangi galaksiyi inceliyoruz?',
      archetype: 'hoots',
      accessory: 'glasses',
      expression: 'focused',
      primaryColor: '#F59E0B',
      secondaryColor: '#78350F',
      eyeColor: '#FEF3C7',
    },
    'Bilge baykuş'
  );

  assert.equal(normalized.name, 'Nebula Puhu');
  assert.equal(normalized.archetype, 'hoots');
  assert.equal(normalized.accessory, 'glasses');
  assert.equal(normalized.expression, 'focused');
  assert.equal(normalized.palette.primary, '#F59E0B');

  const fallbackNormalized = normalizeGeneratedMascotDesign(
    {
      archetype: 'invalid_shape',
      accessory: 'invalid_acc',
      primaryColor: 'bad',
    },
    'Yeşil doğa filizi'
  );
  assert.equal(fallbackNormalized.archetype, 'seedy');
  assert.equal(fallbackNormalized.accessory, 'halo');
  assert.equal(fallbackNormalized.palette.primary, '#4ADE80');
});

test('suggestMascotArchetypeFromPrompt and custom mascot creation/removal work cleanly', () => {
  assert.equal(
    suggestMascotArchetypeFromPrompt('Bilge gece baykuşu').archetype,
    'hoots'
  );
  assert.equal(
    suggestMascotArchetypeFromPrompt('Hızlı ateş kıvılcımı').archetype,
    'fireball'
  );
  assert.equal(
    suggestMascotArchetypeFromPrompt('Yeşil doğa filizi').archetype,
    'seedy'
  );

  let state = createDefaultMascotsState();
  const custom = createCustomMascotItem({
    name: 'Nova',
    description: 'Bilge gece baykuşu araştırma rehberi',
    accessory: 'halo',
    expression: 'curious',
    palette: { primary: '#8B5CF6', secondary: '#4C1D95', eyeColor: '#DDD6FE' },
    greeting: 'Merhaba araştırmacı!',
  });
  assert.equal(custom.archetype, 'hoots');
  assert.equal(custom.accessory, 'halo');
  assert.equal(custom.expression, 'curious');
  assert.equal(custom.accentColor, '#8B5CF6');
  assert.equal(custom.isCustom, true);

  state = addCustomMascotToState(state, custom);
  assert.equal(state.selectedMascotId, custom.id);
  assert.equal(resolveSelectedMascot(state)?.greeting, 'Merhaba araştırmacı!');

  state = removeCustomMascotFromState(state, custom.id);
  assert.equal(state.customMascots.length, 0);
  assert.equal(state.selectedMascotId, 'none');
});
