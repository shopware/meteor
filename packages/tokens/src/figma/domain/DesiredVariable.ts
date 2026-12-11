import type { Dictionary } from '../../dictionary/domain/Dictionary.js';

/** A hex color, a number, a string, or an alias to the variable of the token with the given path. */
export type DesiredValue = string | number | { alias: string };

/** A variable as the token files want it in Figma. */
export type DesiredVariable = {
  /** The token path, such as `color.brand.1000`. */
  path: string;
  type: 'COLOR' | 'FLOAT' | 'STRING';
  /** The value for each mode, by the name of the mode in Figma. */
  values: Record<string, DesiredValue>;
  description: string;
  hidden: boolean;
};

type Token = ReturnType<Dictionary['tokens']>[number];

const FIGMA_TYPES: Record<string, DesiredVariable['type']> = {
  color: 'COLOR',
  dimension: 'FLOAT',
  fontWeight: 'FLOAT',
  number: 'FLOAT',
  fontFamily: 'STRING',
};

/** Describes a token as a Figma variable. Its `values` hold one value for each mode. */
export function toDesiredVariable(
  token: Token,
  values: Record<string, Token['$value']>,
): DesiredVariable {
  const type = FIGMA_TYPES[token.$type];

  if (!type) {
    throw new Error(
      `Failed to push to Figma; The type "${token.$type}" of "${token.path}" has no counterpart in Figma.`,
    );
  }

  return {
    path: token.path,
    type,
    values: Object.fromEntries(
      Object.entries(values).map(([mode, value]) => [
        mode,
        toDesiredValue(value),
      ]),
    ),
    // Figma has no field for deprecations, so the note goes into the description
    description: token.$deprecated
      ? `Deprecated: ${token.$deprecated === true ? 'There is no direct replacement.' : token.$deprecated}`
      : (token.$description ?? ''),
    hidden: Boolean(token.$deprecated),
  };
}

function toDesiredValue(value: Token['$value']): DesiredValue {
  const alias = typeof value === 'string' && /^\{(.+)\}$/.exec(value)?.[1];

  return alias ? { alias } : value;
}
