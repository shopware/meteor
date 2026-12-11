import { expect, test } from 'vitest';
import type {
  FigmaApiResponse,
  FigmaVariable,
} from '../infrastructure/FigmaApi.js';
import type { DesiredValue, DesiredVariable } from './DesiredVariable.js';
import { VariablesPlan } from './VariablesPlan.js';

const COLLECTION_ID = 'VariableCollectionId:1:0';
const MODE_ID = '1:0';
const OPTIONS = { collectionName: 'Primitives' };

function variable(
  id: number,
  name: string,
  value: FigmaVariable['valuesByMode'][string],
  overrides: Partial<FigmaVariable> = {},
): FigmaVariable {
  const isColor = typeof value === 'object';

  return {
    id: `VariableID:1:${id}`,
    name,
    key: `key-${id}`,
    variableCollectionId: COLLECTION_ID,
    resolvedType: isColor ? 'COLOR' : 'FLOAT',
    valuesByMode: { [MODE_ID]: value },
    remote: false,
    description: '',
    hiddenFromPublishing: false,
    scopes: ['ALL_SCOPES'],
    ...overrides,
  };
}

function response(variables: FigmaVariable[]): FigmaApiResponse {
  return {
    status: 200,
    error: false,
    meta: {
      variables: Object.fromEntries(variables.map((item) => [item.id, item])),
      variableCollections: {
        [COLLECTION_ID]: {
          id: COLLECTION_ID,
          name: 'Primitives',
          key: 'collection-key',
          modes: [{ modeId: MODE_ID, name: 'Value' }],
          defaultModeId: MODE_ID,
          remote: false,
          hiddenFromPublishing: false,
          variableIds: variables.map((item) => item.id),
        },
      },
    },
  };
}

function token(
  path: string,
  value: DesiredValue,
  overrides: Partial<DesiredVariable> = {},
): DesiredVariable {
  return {
    path,
    type: typeof value === 'number' ? 'FLOAT' : 'COLOR',
    values: { Value: value },
    description: '',
    hidden: false,
    ...overrides,
  };
}

const white = { r: 1, g: 1, b: 1, a: 1 };

test('plans nothing when Figma matches the tokens', () => {
  // GIVEN
  const figma = response([
    variable(1, 'color/white', white),
    variable(2, 'scale/size/16', 16),
  ]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('color.white', '#ffffff'), token('scale.size.16', 16)],
    OPTIONS,
  );

  // THEN
  expect(plan.isEmpty).toBe(true);
  expect(plan.unchanged.map((item) => item.name)).toStrictEqual([
    'color/white',
    'scale/size/16',
  ]);
  expect(plan.toRequests()).toStrictEqual([]);
});

test('treats a color as unchanged when Figma stores it with the precision of a 32 bit float', () => {
  // GIVEN
  const figma = response([
    variable(1, 'color/slate/50', {
      r: 0.9803921580314636,
      g: 0.9843137264251709,
      b: 0.9960784316062927,
      a: 1,
    }),
  ]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('color.slate.50', '#fafbfe')],
    OPTIONS,
  );

  // THEN
  expect(plan.isEmpty).toBe(true);
});

test('creates a variable for a token that Figma does not have', () => {
  // GIVEN
  const figma = response([]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('color.brand.1000', '#0069fc')],
    OPTIONS,
  );

  // THEN
  expect(plan.toRequests()).toStrictEqual([
    {
      variables: [
        {
          action: 'CREATE',
          id: 'new:color.brand.1000',
          name: 'color/brand/1000',
          variableCollectionId: COLLECTION_ID,
          resolvedType: 'COLOR',
          description: '',
          hiddenFromPublishing: false,
        },
      ],
      variableModeValues: [
        {
          variableId: 'new:color.brand.1000',
          modeId: MODE_ID,
          value: { r: 0, g: 105 / 255, b: 252 / 255, a: 1 },
        },
      ],
    },
  ]);
});

test('writes the transparency of a color as its alpha channel', () => {
  // GIVEN
  const figma = response([]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('color.backdrop', '#10101399')],
    OPTIONS,
  );

  // THEN
  expect(plan.toRequests()[0]?.variableModeValues[0]?.value).toStrictEqual({
    r: 16 / 255,
    g: 16 / 255,
    b: 19 / 255,
    a: 0.6,
  });
});

test('updates only what differs from the token', () => {
  // GIVEN
  const figma = response([
    variable(1, 'color/white', { r: 0, g: 0, b: 0, a: 1 }),
    variable(2, 'scale/size/16', 16, { description: 'Old' }),
    variable(3, 'scale/size/20', 20),
  ]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [
      token('color.white', '#ffffff'),
      token('scale.size.16', 16, { description: 'New' }),
      token('scale.size.20', 20, { hidden: true }),
    ],
    OPTIONS,
  );

  // THEN
  expect(plan.toRequests()).toStrictEqual([
    {
      variables: [
        { action: 'UPDATE', id: 'VariableID:1:2', description: 'New' },
        { action: 'UPDATE', id: 'VariableID:1:3', hiddenFromPublishing: true },
      ],
      variableModeValues: [
        { variableId: 'VariableID:1:1', modeId: MODE_ID, value: white },
      ],
    },
  ]);
});

test('matches a Figma name with spaces and capitals to its token path', () => {
  // GIVEN
  const figma = response([variable(1, 'Border Radius/3XL', 24)]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('border-radius.3xl', 24)],
    OPTIONS,
  );

  // THEN
  expect(plan.isEmpty).toBe(true);
});

test('keeps variables that only exist in Figma', () => {
  // GIVEN
  const figma = response([variable(1, 'color/zinc/50', white)]);

  // WHEN
  const plan = VariablesPlan.create(figma, [], OPTIONS);

  // THEN
  expect(plan.isEmpty).toBe(true);
  expect(plan.onlyInFigma.map((item) => item.name)).toStrictEqual([
    'color/zinc/50',
  ]);
});

test('deletes variables that only exist in Figma when asked to', () => {
  // GIVEN
  const figma = response([variable(1, 'legacy/color/zinc/50', white)]);

  // WHEN
  const plan = VariablesPlan.create(figma, [], {
    ...OPTIONS,
    deleteRemoved: true,
  });

  // THEN
  expect(plan.toRequests()[0]?.variables).toStrictEqual([
    { action: 'DELETE', id: 'VariableID:1:1' },
  ]);
});

test('moves the variables of a replaced group to legacy in a request of their own, then creates the tokens again', () => {
  // GIVEN
  const figma = response([
    variable(1, 'color/red/500', { r: 1, g: 0, b: 0, a: 1 }),
    variable(2, 'color/zinc/50', white),
    variable(3, 'scale/size/16', 16),
  ]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('color.red.500', '#ffffff'), token('scale.size.16', 16)],
    { ...OPTIONS, replaceGroups: ['color'] },
  );

  // THEN
  expect(plan.toRequests()).toStrictEqual([
    {
      variables: [
        {
          action: 'UPDATE',
          id: 'VariableID:1:1',
          name: 'legacy/color/red/500',
        },
        {
          action: 'UPDATE',
          id: 'VariableID:1:2',
          name: 'legacy/color/zinc/50',
        },
      ],
      variableModeValues: [],
    },
    {
      variables: [
        {
          action: 'CREATE',
          id: 'new:color.red.500',
          name: 'color/red/500',
          variableCollectionId: COLLECTION_ID,
          resolvedType: 'COLOR',
          description: '',
          hiddenFromPublishing: false,
        },
      ],
      variableModeValues: [
        { variableId: 'new:color.red.500', modeId: MODE_ID, value: white },
      ],
    },
  ]);
  expect(plan.unchanged.map((item) => item.name)).toStrictEqual([
    'scale/size/16',
  ]);
});

test('throws when a group was replaced before', () => {
  // GIVEN
  const figma = response([
    variable(1, 'legacy/color/red/500', white),
    variable(2, 'color/red/500', white),
  ]);

  // WHEN
  const act = () =>
    VariablesPlan.create(figma, [token('color.red.500', '#ffb3ac')], {
      ...OPTIONS,
      replaceGroups: ['color'],
    });

  // THEN
  expect(act).toThrowError(
    'Failed to plan the push; "legacy/color/red/500" shows that this group was replaced before. Run the push without replacing it.',
  );
});

test('throws when a token has another type than its variable', () => {
  // GIVEN
  const figma = response([variable(1, 'scale/size/16', 16)]);

  // WHEN
  const act = () =>
    VariablesPlan.create(figma, [token('scale.size.16', '#ffffff')], OPTIONS);

  // THEN
  expect(act).toThrowError(
    'Failed to plan the push; "scale/size/16" is FLOAT in Figma and COLOR in the token files. Figma cannot change the type of a variable.',
  );
});

test('throws when the collection does not exist', () => {
  // WHEN
  const act = () =>
    VariablesPlan.create(response([]), [], { collectionName: 'Tokens' });

  // THEN
  expect(act).toThrowError(
    'Failed to plan the push; The file has no collection with the name "Tokens".',
  );
});

test('throws when the mode does not exist', () => {
  // WHEN
  const act = () =>
    VariablesPlan.create(
      response([]),
      [token('color.white', '#ffffff', { values: { 'Dark mode': '#000000' } })],
      OPTIONS,
    );

  // THEN
  expect(act).toThrowError(
    'Failed to plan the push; The collection "Primitives" has no mode with the name "Dark mode".',
  );
});

test('reports the number of changes with the first names', () => {
  // GIVEN
  const figma = response([
    variable(1, 'color/zinc/50', white),
    variable(2, 'scale/size/16', 16),
  ]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('color.white', '#ffffff'), token('scale.size.16', 16)],
    { ...OPTIONS, replaceGroups: ['color'] },
  );

  // THEN
  expect(plan.toReport()).toMatchInlineSnapshot(`
    "move to legacy/        1   color/zinc/50
    create                 1   color/white
    update                 0
    delete                 0
    unchanged              1   scale/size/16
    only in Figma, kept    0"
  `);
});

const TWO_MODES = [
  { modeId: MODE_ID, name: 'Light mode' },
  { modeId: '1:1', name: 'Dark mode' },
];

function withModes(figma: FigmaApiResponse): FigmaApiResponse {
  const collection = figma.meta.variableCollections[COLLECTION_ID];
  if (collection) collection.modes = TWO_MODES;

  return figma;
}

const black = { r: 0, g: 0, b: 0, a: 1 };

test('creates a variable with a value for every mode', () => {
  // GIVEN
  const figma = withModes(response([]));

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [
      token('color.text', '', {
        values: { 'Light mode': '#000000', 'Dark mode': '#ffffff' },
      }),
    ],
    OPTIONS,
  );

  // THEN
  expect(plan.toRequests()[0]?.variableModeValues).toStrictEqual([
    { variableId: 'new:color.text', modeId: MODE_ID, value: black },
    { variableId: 'new:color.text', modeId: '1:1', value: white },
  ]);
});

test('writes only the mode whose value differs', () => {
  // GIVEN
  const figma = withModes(
    response([
      variable(1, 'color/text', black, {
        valuesByMode: { [MODE_ID]: black, '1:1': black },
      }),
    ]),
  );

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [
      token('color.text', '', {
        values: { 'Light mode': '#000000', 'Dark mode': '#ffffff' },
      }),
    ],
    OPTIONS,
  );

  // THEN
  expect(plan.toRequests()).toStrictEqual([
    {
      variables: [],
      variableModeValues: [
        { variableId: 'VariableID:1:1', modeId: '1:1', value: white },
      ],
    },
  ]);
});

test('points an alias at the variable of the collection with the path of the alias', () => {
  // GIVEN
  const figma = response([variable(1, 'color/text', white)]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [
      token('color.text', '#ffffff'),
      token('color.icon', { alias: 'color.text' }),
      token('color.border', { alias: 'color.icon' }),
    ],
    OPTIONS,
  );

  // THEN
  expect(plan.toRequests()[0]?.variableModeValues).toStrictEqual([
    {
      variableId: 'new:color.icon',
      modeId: MODE_ID,
      value: { type: 'VARIABLE_ALIAS', id: 'VariableID:1:1' },
    },
    {
      variableId: 'new:color.border',
      modeId: MODE_ID,
      value: { type: 'VARIABLE_ALIAS', id: 'new:color.icon' },
    },
  ]);
});

test('treats an alias as unchanged when the variable already points at its target', () => {
  // GIVEN
  const figma = response([
    variable(1, 'color/text', white),
    variable(2, 'color/icon', { type: 'VARIABLE_ALIAS', id: 'VariableID:1:1' }),
  ]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [
      token('color.text', '#ffffff'),
      token('color.icon', { alias: 'color.text' }),
    ],
    OPTIONS,
  );

  // THEN
  expect(plan.isEmpty).toBe(true);
});

test('replaces an alias by a value when the token holds a value', () => {
  // GIVEN
  const figma = response([
    variable(1, 'color/text', {
      type: 'VARIABLE_ALIAS',
      id: `VariableID:${'a'.repeat(40)}/2:2`,
    }),
  ]);

  // WHEN
  const plan = VariablesPlan.create(
    figma,
    [token('color.text', '#ffffff')],
    OPTIONS,
  );

  // THEN
  expect(plan.toRequests()[0]?.variableModeValues).toStrictEqual([
    { variableId: 'VariableID:1:1', modeId: MODE_ID, value: white },
  ]);
});

test('throws when an alias points at a variable that does not exist', () => {
  // WHEN
  const act = () =>
    VariablesPlan.create(
      response([]),
      [token('color.text', { alias: 'color.neutral.1600' })],
      OPTIONS,
    );

  // THEN
  expect(act).toThrowError(
    'Failed to plan the push; 1 aliases point at variables the collection does not have: {color.neutral.1600} in "color.text".',
  );
});
