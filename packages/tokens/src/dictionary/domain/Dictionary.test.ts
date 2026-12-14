import { expect, test } from 'vitest';
import { FigmaApiResponse } from '../../figma/infrastructure/FigmaApi.js';
import { Dictionary } from './Dictionary.js';

test('creates a dictionary out of Figma Variables', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:11953:115880': {
          id: 'VariableID:11953:115880',
          name: 'blue',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0,
              g: 0,
              b: 1,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:11953:115880'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
  }).value;

  // THEN
  expect(result).toStrictEqual({
    blue: {
      $type: 'color',
      $value: '#0000ff',
      $description: '',
    },
  });
});

test('creates a dictionary with nested Tokens out of Figma Variables', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:11953:115880': {
          id: 'VariableID:11953:115880',
          name: 'Neutrals / Gray / 50',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0.9764705896377563,
              g: 0.9803921580314636,
              b: 0.9843137264251709,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:11953:115880'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
  }).value;

  // THEN
  expect(result).toStrictEqual({
    neutrals: {
      gray: {
        50: {
          $type: 'color',
          $value: '#f9fafb',
          $description: '',
        },
      },
    },
  });
});

test('creates a dictionary containing an aliased Token out of Figma Variables', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:41413:11953': {
          id: 'VariableID:41413:11953',
          name: 'Neutrals / Gray / 50',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0,
              g: 0,
              b: 1,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
        'VariableID:11953:115880': {
          id: 'VariableID:11953:115880',
          name: 'Text / Secondary / Default',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              type: 'VARIABLE_ALIAS',
              id: 'VariableID:db9aa5d3b7c6f03b4cddb78e045b566fae112d17/41413:11953',
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:11953:115880'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
  }).value;

  // THEN
  expect(result).toStrictEqual({
    neutrals: {
      gray: {
        50: {
          $type: 'color',
          $value: '#0000ff',
          $description: '',
        },
      },
    },
    text: {
      secondary: {
        default: {
          $type: 'color',
          $value: '{neutrals.gray.50}',
          $description: '',
        },
      },
    },
  });
});

test('creates a dictionary containing aliased Tokens that reference Design Tokens from other files', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:41413:11953': {
          id: 'VariableID:41413:11953',
          name: 'Color / Elevation / Surface / Overlay',
          key: 'd7db1858980b1b6fcbde5ebbaeb48b1880c68a55',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              type: 'VARIABLE_ALIAS',
              id: 'VariableID:db9aa5d3b7c6f03b4cddb78e045b566fae112d17/51413:51953',
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:41413:11953'],
        },
      },
    },
  };

  const responseOfFileWithPrimitiveTokens: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variableCollections: {
        'VariableCollectionId:21953:215879': {
          id: 'VariableCollectionId:21953:215879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:51413:51953'],
        },
      },
      variables: {
        'VariableID:51413:51953': {
          id: 'VariableID:51413:51953',
          name: 'Gray / 50',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0,
              g: 0,
              b: 0,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
    remoteFiles: [responseOfFileWithPrimitiveTokens],
  }).value;

  // THEN
  expect(result).toStrictEqual({
    color: {
      elevation: {
        surface: {
          overlay: {
            $type: 'color',
            $value: '{gray.50}',
            $description: '',
          },
        },
      },
    },
  });
});

test('return a JSON representation of the dictionary', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:11953:115880': {
          id: 'VariableID:11953:115880',
          name: 'blue',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0,
              g: 0,
              b: 1,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:11953:115880'],
        },
      },
    },
  };

  const subject = Dictionary.fromFigmaApiResponse(response, {
    mode: 'Default',
  });

  // WHEN
  const result = subject.toJSON();

  expect(result).toMatchInlineSnapshot(`
    "{
      "blue": {
        "$value": "#0000ff",
        "$type": "color",
        "$description": ""
      }
    }
    "
  `);
});

test('returns a flat object with all design tokens stored in the Dictionary', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variableCollections: {
        'VariableCollectionId:21953:215879': {
          id: 'VariableCollectionId:21953:215879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:51413:51953'],
        },
      },
      variables: {
        'VariableID:51413:51953': {
          id: 'VariableID:51413:51953',
          name: 'Gray / 50',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0,
              g: 0,
              b: 1,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
        'VariableID:61413:51953': {
          id: 'VariableID:61413:51953',
          name: 'Gray / 900',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 1,
              g: 1,
              b: 1,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
        'VariableID:41413:51953': {
          id: 'VariableID:41413:51953',
          name: 'Font / Weight / 200',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'FLOAT',
          valuesByMode: {
            '11953:0': 200,
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
        'VariableID:41513:51953': {
          id: 'VariableID:41513:51953',
          name: 'Font / Family / Heading',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'STRING',
          valuesByMode: {
            '11953:0': 'Inter',
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
    },
  };

  const subject = Dictionary.fromFigmaApiResponse(response, {
    mode: 'Default',
  });

  // WHEN
  const result = subject.flat();

  // THEN
  expect(result).toStrictEqual({
    'gray.50': '#0000ff',
    'gray.900': '#ffffff',
    'font.family.heading': 'Inter',
    'font.weight.200': 200,
  });
});

test('throws an error if the mode is not found in the FigmaApiResponse', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variableCollections: {
        'VariableCollectionId:21953:215879': {
          id: 'VariableCollectionId:21953:215879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:51413:51953'],
        },
      },
      variables: {
        'VariableID:51413:51953': {
          id: 'VariableID:51413:51953',
          name: 'Gray / 50',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0,
              g: 0,
              b: 1,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
        'VariableID:61413:51953': {
          id: 'VariableID:61413:51953',
          name: 'Gray / 900',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 1,
              g: 1,
              b: 1,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
    },
  };

  // WHEN
  const execute = () =>
    Dictionary.fromFigmaApiResponse(response, {
      mode: 'Light mode',
    });

  // THEN
  expect(execute).toThrowErrorMatchingInlineSnapshot(
    `[Error: Failed to create Dictionary; Could not find mode with the name "Light mode"]`,
  );
});

test('creates a dictionary with string tokens', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:11953:115880': {
          id: 'VariableID:11953:115880',
          name: 'Font / Family / Headings',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'STRING',
          valuesByMode: {
            '11953:0': 'Inter',
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:11953:115880'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
  }).value;

  // THEN
  expect(result).toStrictEqual({
    font: {
      family: {
        headings: {
          $type: 'string',
          $value: 'Inter',
          $description: '',
        },
      },
    },
  });
});

test('creates a dictionary with number tokens', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:11953:115880': {
          id: 'VariableID:11953:115880',
          name: 'Font / Weight / 200',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'FLOAT',
          valuesByMode: {
            '11953:0': 200,
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:11953:115880'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
  }).value;

  // THEN
  expect(result).toStrictEqual({
    font: {
      weight: {
        200: {
          $type: 'float',
          $value: 200,
          $description: '',
        },
      },
    },
  });
});

test('Creates a dictionary with variable aliases from the same file', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:41413:11953': {
          id: 'VariableID:41413:11953',
          name: 'border radius/m',
          key: 'd7db1858980b1b6fcbde5ebbaeb48b1880c68a55',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'FLOAT',
          valuesByMode: {
            '11953:0': {
              type: 'VARIABLE_ALIAS',
              id: 'VariableID:db9aa5d3b7c6f03b4cddb78e045b566fae112d17/51413:51953',
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
        'VariableID:64259:28974': {
          id: 'VariableID:64259:28974',
          name: 'border radius/card',
          key: 'l4dh1d48980b1b6fcbde5ebbaeb48b1880c68a55',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'FLOAT',
          valuesByMode: {
            '11953:0': {
              type: 'VARIABLE_ALIAS',
              id: 'VariableID:41413:11953',
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:41413:11953', 'VariableID:64259:28974'],
        },
      },
    },
  };

  const responseOfFileWithPrimitiveTokens: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variableCollections: {
        'VariableCollectionId:21953:215879': {
          id: 'VariableCollectionId:21953:215879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:51413:51953'],
        },
      },
      variables: {
        'VariableID:51413:51953': {
          id: 'VariableID:51413:51953',
          name: 'scale/size/8',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:21953:215879',
          resolvedType: 'FLOAT',
          valuesByMode: {
            '11953:0': {
              r: 0,
              g: 0,
              b: 0,
              a: 1,
            },
          },
          remote: false,
          description: '',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
    remoteFiles: [responseOfFileWithPrimitiveTokens],
  }).value;

  // THEN
  expect(result).toStrictEqual({
    'border-radius': {
      m: {
        $type: 'float',
        $value: '{scale.size.8}',
        $description: '',
      },
      card: {
        $type: 'float',
        $value: '{border-radius.m}',
        $description: '',
      },
    },
  });
});

test('creates a dictionary with a token that has a description', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:11953:115880': {
          id: 'VariableID:11953:115880',
          name: 'Primary / Blue / 500',
          key: 'db9aa5d3b7c6f03b4cddb78e045b566fae112d17',
          variableCollectionId: 'VariableCollectionId:11953:115879',
          resolvedType: 'COLOR',
          valuesByMode: {
            '11953:0': {
              r: 0.2,
              g: 0.4,
              b: 0.8,
              a: 1,
            },
          },
          remote: false,
          description:
            'Primary brand color used for main actions and highlights',
          hiddenFromPublishing: false,
          scopes: ['ALL_SCOPES'],
        },
      },
      variableCollections: {
        'VariableCollectionId:11953:115879': {
          id: 'VariableCollectionId:11953:115879',
          name: '.Design Tokens',
          key: '9130479ef323598b1ccfb32e7b16dc80fcb30f14',
          modes: [{ modeId: '11953:0', name: 'Default' }],
          defaultModeId: '11953:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:11953:115880'],
        },
      },
    },
  };

  const subject = Dictionary;

  // WHEN
  const result = subject.fromFigmaApiResponse(response, {
    mode: 'Default',
  }).value;

  // THEN
  expect(result).toStrictEqual({
    primary: {
      blue: {
        500: {
          $type: 'color',
          $value: '#3366cc',
          $description:
            'Primary brand color used for main actions and highlights',
        },
      },
    },
  });
});

function colorVariable(
  id: string,
  name: string,
  collectionId: string,
  modeId: string,
): FigmaApiResponse['meta']['variables'][string] {
  return {
    id,
    name,
    key: id.replace(/\D/g, '').padEnd(40, '0'),
    variableCollectionId: collectionId,
    resolvedType: 'COLOR',
    valuesByMode: { [modeId]: { r: 0, g: 0, b: 1, a: 1 } },
    remote: false,
    description: '',
    hiddenFromPublishing: false,
    scopes: ['ALL_SCOPES'],
  };
}

function collection(
  id: string,
  name: string,
  mode: { modeId: string; name: string },
): FigmaApiResponse['meta']['variableCollections'][string] {
  return {
    id,
    name,
    key: id.replace(/\D/g, '').padEnd(40, '0'),
    modes: [mode],
    defaultModeId: mode.modeId,
    remote: false,
    hiddenFromPublishing: false,
    variableIds: [],
  };
}

test('creates a dictionary out of every collection that has the mode', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:1:1': colorVariable(
          'VariableID:1:1',
          'color/zinc/50',
          'VariableCollectionId:1:0',
          '1:0',
        ),
        'VariableID:2:1': colorVariable(
          'VariableID:2:1',
          'color/neutral/50',
          'VariableCollectionId:2:0',
          '2:0',
        ),
      },
      variableCollections: {
        'VariableCollectionId:1:0': collection(
          'VariableCollectionId:1:0',
          'Primitives',
          { modeId: '1:0', name: 'Value' },
        ),
        'VariableCollectionId:2:0': collection(
          'VariableCollectionId:2:0',
          'New primitives',
          { modeId: '2:0', name: 'Value' },
        ),
      },
    },
  };

  // WHEN
  const result = Dictionary.fromFigmaApiResponse(response, {
    mode: 'Value',
  }).flat();

  // THEN
  expect(result).toStrictEqual({
    'color.zinc.50': '#0000ff',
    'color.neutral.50': '#0000ff',
  });
});

test('skips collections without the mode and warns about them', () => {
  // GIVEN
  const response: FigmaApiResponse = {
    status: 200,
    error: false,
    meta: {
      variables: {
        'VariableID:1:1': colorVariable(
          'VariableID:1:1',
          'color/zinc/50',
          'VariableCollectionId:1:0',
          '1:0',
        ),
        'VariableID:2:1': colorVariable(
          'VariableID:2:1',
          'color/neutral/50',
          'VariableCollectionId:2:0',
          '2:0',
        ),
      },
      variableCollections: {
        'VariableCollectionId:1:0': collection(
          'VariableCollectionId:1:0',
          'Primitives',
          { modeId: '1:0', name: 'Value' },
        ),
        'VariableCollectionId:2:0': collection(
          'VariableCollectionId:2:0',
          'New primitives',
          { modeId: '2:0', name: 'Mode 1' },
        ),
      },
    },
  };
  const warnings: string[] = [];

  // WHEN
  const result = Dictionary.fromFigmaApiResponse(response, {
    mode: 'Value',
    onWarning: (message) => warnings.push(message),
  }).flat();

  // THEN
  expect(result).toStrictEqual({ 'color.zinc.50': '#0000ff' });
  expect(warnings).toStrictEqual([
    'Skipped the collection "New primitives"; It has no mode with the name "Value".',
  ]);
});

test('creates a dictionary out of its JSON representation', () => {
  // GIVEN
  const json = JSON.stringify({
    color: { neutral: { 50: { $value: '#fafafa', $type: 'color' } } },
  });

  // WHEN
  const result = Dictionary.fromJSON(json);

  // THEN
  expect(result.flat()).toStrictEqual({ 'color.neutral.50': '#fafafa' });
  expect(Dictionary.fromJSON(result.toJSON()).value).toStrictEqual(
    result.value,
  );
});

test('reads colors of the Design Tokens format as hex values', () => {
  // GIVEN
  const json = JSON.stringify({
    $schema: 'https://www.designtokens.org/schemas/2025.10/format.json',
    color: {
      brand: {
        1000: {
          $value: {
            colorSpace: 'oklch',
            components: [0.5672, 0.2338, 258.63],
            hex: '#0069fc',
          },
          $type: 'color',
        },
      },
      backdrop: {
        $value: {
          colorSpace: 'oklch',
          components: [0.1744, 0.0061, 285.74],
          alpha: 0.6,
          hex: '#101013',
        },
        $type: 'color',
      },
    },
  });

  // WHEN
  const result = Dictionary.fromDesignTokens(json);

  // THEN
  expect(result.flat()).toStrictEqual({
    'color.brand.1000': '#0069fc',
    'color.backdrop': '#10101399',
  });
});

test('converts the OKLCH components when a color has no hex value', () => {
  // GIVEN
  const json = JSON.stringify({
    color: {
      white: {
        $value: { colorSpace: 'oklch', components: [1, 0, 'none'] },
        $type: 'color',
      },
    },
  });

  // WHEN
  const result = Dictionary.fromDesignTokens(json);

  // THEN
  expect(result.flat()).toStrictEqual({ 'color.white': '#ffffff' });
});

test('reads dimensions of the Design Tokens format as pixels', () => {
  // GIVEN
  const json = JSON.stringify({
    scale: {
      size: {
        16: { $value: { value: 16, unit: 'px' }, $type: 'dimension' },
        32: { $value: { value: 2, unit: 'rem' }, $type: 'dimension' },
      },
    },
  });

  // WHEN
  const result = Dictionary.fromDesignTokens(json);

  // THEN
  expect(result.flat()).toStrictEqual({
    'scale.size.16': 16,
    'scale.size.32': 32,
  });
});

test('keeps aliases, font weights and font families of the Design Tokens format', () => {
  // GIVEN
  const json = JSON.stringify({
    font: {
      weight: {
        400: { $value: 400, $type: 'fontWeight' },
        regular: { $value: '{font.weight.400}', $type: 'fontWeight' },
      },
      family: {
        body: { $value: 'Inter', $type: 'fontFamily' },
      },
    },
  });

  // WHEN
  const result = Dictionary.fromDesignTokens(json);

  // THEN
  expect(result.flat()).toStrictEqual({
    'font.weight.400': 400,
    'font.weight.regular': '{font.weight.400}',
    'font.family.body': 'Inter',
  });
});

test('inherits the type of a group and keeps description and deprecation', () => {
  // GIVEN
  const json = JSON.stringify({
    color: {
      $type: 'color',
      text: {
        primary: { $value: '{color.neutral.1600}', $description: 'Use it.' },
        tertiary: { $value: '{color.text.primary}', $deprecated: 'Gone.' },
      },
    },
  });

  // WHEN
  const result = Dictionary.fromDesignTokens(json);

  // THEN
  expect(result.value).toStrictEqual({
    color: {
      text: {
        primary: {
          $value: '{color.neutral.1600}',
          $type: 'color',
          $description: 'Use it.',
        },
        tertiary: {
          $value: '{color.text.primary}',
          $type: 'color',
          $deprecated: 'Gone.',
        },
      },
    },
  });
});

test('throws for a token of the Design Tokens format without a type', () => {
  // GIVEN
  const json = JSON.stringify({ color: { text: { $value: '#000000' } } });

  // WHEN
  const act = () => Dictionary.fromDesignTokens(json);

  // THEN
  expect(act).toThrowError(
    'Failed to create Dictionary; The token "color.text" has no type.',
  );
});

test('throws for a value of the Design Tokens format that is not supported', () => {
  // GIVEN
  const json = JSON.stringify({
    duration: {
      fast: { $value: { value: 100, unit: 'ms' }, $type: 'duration' },
    },
  });

  // WHEN
  const act = () => Dictionary.fromDesignTokens(json);

  // THEN
  expect(act).toThrowError(
    'Failed to create Dictionary; The value of the token "duration.fast" is not supported.',
  );
});

test('merges dictionaries, with later ones replacing tokens of earlier ones', () => {
  // GIVEN
  const first = Dictionary.fromJSON(
    JSON.stringify({
      color: {
        a: { $value: '#000000', $type: 'color' },
        b: { $value: '#111111', $type: 'color' },
      },
    }),
  );
  const second = Dictionary.fromJSON(
    JSON.stringify({
      color: { b: { $value: '#222222', $type: 'color' } },
      scale: { 4: { $value: 4, $type: 'dimension' } },
    }),
  );

  // WHEN
  const result = Dictionary.merge(first, second);

  // THEN
  expect(result.flat()).toStrictEqual({
    'color.a': '#000000',
    'color.b': '#222222',
    'scale.4': 4,
  });
});

test('lists every token with its path, value, type and notes', () => {
  // GIVEN
  const subject = Dictionary.fromDesignTokens(
    JSON.stringify({
      scale: {
        size: {
          16: { $value: { value: 16, unit: 'px' }, $type: 'dimension' },
        },
      },
      color: {
        text: {
          $value: '{color.neutral.1600}',
          $type: 'color',
          $deprecated: 'Gone.',
        },
      },
    }),
  );

  // WHEN
  const result = subject.tokens();

  // THEN
  expect(result).toStrictEqual([
    { path: 'scale.size.16', $value: 16, $type: 'dimension' },
    {
      path: 'color.text',
      $value: '{color.neutral.1600}',
      $type: 'color',
      $deprecated: 'Gone.',
    },
  ]);
});

const token = (value: string) => ({ $value: value, $type: 'color' });

test('picks the tokens with the given paths', () => {
  // GIVEN
  const subject = Dictionary.fromJSON(
    JSON.stringify({
      color: {
        text: { default: token('#111111'), hover: token('#222222') },
        border: { default: token('#333333') },
      },
    }),
  );

  // WHEN
  const result = subject.pick(['color.text.hover', 'color.border.default']);

  // THEN
  expect(result.flat()).toStrictEqual({
    'color.text.hover': '#222222',
    'color.border.default': '#333333',
  });
});

test('names the tokens whose value differs from another dictionary', () => {
  // GIVEN
  const shared = Dictionary.fromJSON(
    JSON.stringify({
      color: { gray: { 100: token('#111111'), 200: token('#222222') } },
    }),
  );
  const subject = Dictionary.fromJSON(
    JSON.stringify({
      color: {
        text: { default: token('{color.gray.200}') },
        icon: { default: token('{color.text.default}') },
        border: { default: token('{color.gray.100}') },
      },
    }),
  );
  const other = Dictionary.fromJSON(
    JSON.stringify({
      color: {
        text: { default: token('{color.gray.100}') },
        icon: { default: token('{color.text.default}') },
        border: { default: token('#111111') },
      },
    }),
  );

  // WHEN
  const result = subject.changedPaths(other, [shared]);

  // THEN
  expect(result).toStrictEqual(['color.text.default', 'color.icon.default']);
});

test('reads a shadow of the Design Tokens format as the value of box-shadow', () => {
  // GIVEN
  const px = (value: number) => ({ value, unit: 'px' });
  const black = (alpha: number) => ({
    colorSpace: 'oklch',
    components: [0, 0, 0],
    alpha,
    hex: '#000000',
  });
  const json = JSON.stringify({
    shadow: {
      $type: 'shadow',
      m: {
        $value: [
          {
            color: black(0.2),
            offsetX: px(0),
            offsetY: px(1),
            blur: px(2),
            spread: px(0),
          },
          {
            color: black(0.4),
            offsetX: px(0),
            offsetY: px(4),
            blur: px(8),
            spread: px(-2),
          },
        ],
      },
      ring: {
        $value: {
          color: '{color.border.default}',
          offsetX: px(0),
          offsetY: px(0),
          blur: px(0),
          spread: px(0.5),
        },
      },
      pressed: {
        $value: {
          color: black(1),
          offsetX: px(0),
          offsetY: px(1),
          blur: px(0),
          spread: px(0),
          inset: true,
        },
      },
      card: { $value: '{shadow.m}' },
    },
  });

  // WHEN
  const result = Dictionary.fromDesignTokens(json);

  // THEN
  expect(result.flat()).toStrictEqual({
    'shadow.m': '0 1px 2px 0 #00000033, 0 4px 8px -2px #00000066',
    'shadow.ring': '0 0 0 0.5px {color.border.default}',
    'shadow.pressed': 'inset 0 1px 0 0 #000000',
    'shadow.card': '{shadow.m}',
  });
});

test('throws for a shadow with a length that is not a dimension', () => {
  // GIVEN
  const json = JSON.stringify({
    shadow: {
      m: {
        $value: {
          color: '{color.black}',
          offsetX: { value: 0, unit: 'px' },
          offsetY: '{scale.size.4}',
          blur: { value: 0, unit: 'px' },
          spread: { value: 0, unit: 'px' },
        },
        $type: 'shadow',
      },
    },
  });

  // WHEN
  const result = () => Dictionary.fromDesignTokens(json);

  // THEN
  expect(result).toThrowError(
    'Failed to create Dictionary; The shadow of the token "shadow.m" needs a length for "offsetY".',
  );
});

test('names a shadow as changed when a token inside one of its layers differs', () => {
  // GIVEN
  const shadows = {
    shadow: {
      ring: { $value: '0 0 0 1px {color.border.default}', $type: 'shadow' },
      card: { $value: '{shadow.ring}', $type: 'shadow' },
      m: { $value: '0 1px 2px 0 #00000033', $type: 'shadow' },
    },
  };
  const subject = Dictionary.fromJSON(
    JSON.stringify({
      color: { border: { default: token('#222222') } },
      ...shadows,
    }),
  );
  const other = Dictionary.fromJSON(
    JSON.stringify({
      color: { border: { default: token('#111111') } },
      ...shadows,
    }),
  );

  // WHEN
  const result = subject.changedPaths(other);

  // THEN
  expect(result).toStrictEqual([
    'color.border.default',
    'shadow.ring',
    'shadow.card',
  ]);
});

test('leaves out the tokens of a type', () => {
  // GIVEN
  const subject = Dictionary.fromJSON(
    JSON.stringify({
      color: { text: { default: token('#111111') } },
      shadow: { m: { $value: '0 1px 2px 0 #00000033', $type: 'shadow' } },
    }),
  );

  // WHEN
  const result = subject.withoutType('shadow');

  // THEN
  expect(result.flat()).toStrictEqual({ 'color.text.default': '#111111' });
});
