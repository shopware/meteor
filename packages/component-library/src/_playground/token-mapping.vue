<template>
  <div class="tm">
    <p class="tm__legend">
      Each cell shows the primitive a token uses: the light theme on the left, the dark theme on the
      right. A number alone is a step of the palette named in the heading. The strip marks how many
      tokens of the group use a step, <strong>L</strong> in light and <strong>D</strong> in dark.
      Deprecated tokens are left out.
    </p>

    <section v-for="card in cards" :key="card.title" class="tm__card">
      <h2 class="tm__title">
        {{ card.title }} <span class="tm__palette">{{ card.palette }}</span>
      </h2>

      <div class="tm__strip">
        <div v-for="step in stepsOf(card.palette)" :key="step.name" class="tm__step">
          <div class="tm__step-color" :style="{ background: step.hex }" />
          <div class="tm__step-name">{{ step.name }}</div>
          <div class="tm__step-usage">
            <span v-if="usage(card, 'light', step.name)"
              >L{{ usage(card, "light", step.name) }}</span
            >
            <span v-if="usage(card, 'dark', step.name)">D{{ usage(card, "dark", step.name) }}</span>
          </div>
        </div>
      </div>

      <table class="tm__table">
        <thead>
          <tr>
            <th />
            <th v-for="state in statesOf(card)" :key="state">{{ state }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in card.rows" :key="row">
            <th>{{ row.replace(".", "-") }}</th>
            <td v-for="state in statesOf(card)" :key="state">
              <div v-if="mapping(row, state)" class="tm__cell">
                <span
                  v-for="theme in themes"
                  :key="theme"
                  class="tm__chip"
                  :style="{ background: surfaces[theme].hex, color: labels[theme].hex }"
                  :title="`${theme}: ${mapping(row, state)?.[theme].source}`"
                >
                  <span
                    class="tm__swatch"
                    :style="{ background: mapping(row, state)?.[theme].hex }"
                  />
                  {{ label(card, mapping(row, state)?.[theme]) }}
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup lang="ts">
import primitives from "@shopware-ag/meteor-tokens/tokens/primitives.tokens.json";
import light from "@shopware-ag/meteor-tokens/tokens/light.tokens.json";
import dark from "@shopware-ag/meteor-tokens/tokens/dark.tokens.json";

type Theme = "light" | "dark";
type Tree = { [key: string]: Tree | unknown };
type Token = {
  $value: string | { hex: string; alpha?: number };
  $deprecated?: unknown;
};
type Resolved = { palette: string; step: string; hex: string; source: string };
type Card = { title: string; palette: string; rows: string[] };

const themes: Theme[] = ["light", "dark"];
const files: Record<Theme, Tree> = { light, dark };

const cards: Card[] = [
  {
    title: "Brand",
    palette: "brand",
    rows: ["interaction.primary", "text.brand", "icon.brand", "border.brand", "background.brand"],
  },
  ...[
    ["Critical", "red", "critical"],
    ["Attention", "orange", "attention"],
    ["Positive", "green", "positive"],
    ["Accent", "purple", "accent"],
  ].map(([title, palette, name]) => ({
    title,
    palette,
    rows: ["interaction", "text", "icon", "border", "background"].map((role) => `${role}.${name}`),
  })),
  {
    title: "Neutral",
    palette: "neutral",
    rows: [
      "interaction.secondary",
      "text.primary",
      "text.secondary",
      "icon.primary",
      "icon.secondary",
      "border.primary",
      "border.secondary",
      "background.primary",
      "background.secondary",
      "background.tertiary",
    ],
  },
  {
    title: "Surfaces and static colors",
    palette: "neutral",
    rows: ["elevation.surface", "elevation.floating", "static"],
  },
];

const stateOrder = ["default", "hover", "pressed", "disabled", "inverse"];

function node(tree: Tree, path: string): Tree | undefined {
  return path
    .split(".")
    .reduce<Tree | undefined>((current, key) => current?.[key] as Tree | undefined, tree);
}

function isToken(value: unknown): value is Token {
  return typeof value === "object" && value !== null && "$value" in value;
}

function resolve(theme: Theme, token: Token): Resolved {
  if (typeof token.$value !== "string") {
    const alpha = token.$value.alpha ?? 1;

    return {
      palette: "literal",
      step: `${token.$value.hex} ${Math.round(alpha * 100)}%`,
      hex: token.$value.hex,
      source: "literal value",
    };
  }

  const path = token.$value.slice(1, -1);
  const semantic = node(files[theme], path);
  if (isToken(semantic)) return resolve(theme, semantic);

  const primitive = node(primitives, path);
  if (!isToken(primitive) || typeof primitive.$value === "string") {
    return { palette: "unknown", step: path, hex: "transparent", source: path };
  }

  const [, palette = "", step = ""] = path.split(".");

  return { palette, step, hex: primitive.$value.hex, source: path.split(".").join("/") };
}

function mapping(row: string, state: string) {
  const tokens = themes.map((theme) => node(files[theme], `color.${row}.${state}`));
  const [inLight, inDark] = tokens;

  if (!isToken(inLight) || !isToken(inDark) || inLight.$deprecated) return undefined;

  return { light: resolve("light", inLight), dark: resolve("dark", inDark) };
}

function statesOf(card: Card) {
  const states = new Set(
    card.rows.flatMap((row) =>
      Object.keys(node(light, `color.${row}`) ?? {}).filter((state) => mapping(row, state)),
    ),
  );

  return [
    ...stateOrder.filter((state) => states.has(state)),
    ...[...states].filter((state) => !stateOrder.includes(state)),
  ];
}

function stepsOf(palette: string) {
  return Object.entries(node(primitives, `color.${palette}`) ?? {})
    .filter((entry): entry is [string, Token & { $value: { hex: string } }] => isToken(entry[1]))
    .map(([name, token]) => ({ name, hex: token.$value.hex }));
}

function usage(card: Card, theme: Theme, step: string) {
  return card.rows
    .flatMap((row) => statesOf(card).map((state) => mapping(row, state)?.[theme]))
    .filter((resolved) => resolved?.palette === card.palette && resolved.step === step).length;
}

function label(card: Card, resolved?: Resolved) {
  if (!resolved) return "";
  if (resolved.palette === card.palette) return resolved.step;
  if (resolved.palette === "literal") return resolved.step;

  return `${resolved.palette} ${resolved.step}`.trim();
}

function token(theme: Theme, path: string) {
  return resolve(theme, node(files[theme], path) as Token);
}

const surfaces = {
  light: token("light", "color.elevation.surface.default"),
  dark: token("dark", "color.elevation.surface.default"),
};

const labels = {
  light: token("light", "color.text.primary.default"),
  dark: token("dark", "color.text.primary.default"),
};
</script>

<style scoped>
.tm {
  padding: var(--scale-size-24);
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  color: var(--color-text-primary-default);
  background: var(--color-elevation-surface-default);
}

.tm__legend {
  max-width: 80ch;
  margin: 0;
  color: var(--color-text-secondary-default);
}

.tm__card {
  margin-top: var(--scale-size-32);
}

.tm__title {
  margin: 0 0 var(--scale-size-12);
  font-size: var(--font-size-m);
  font-weight: var(--font-weight-semibold);
}

.tm__palette {
  margin-left: var(--scale-size-8);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-regular);
  color: var(--color-text-secondary-default);
}

.tm__strip {
  display: grid;
  grid-template-columns: repeat(20, minmax(0, 1fr));
  gap: var(--scale-size-2);
  margin-bottom: var(--scale-size-16);
}

.tm__step-color {
  height: var(--scale-size-32);
  border: 1px solid var(--color-border-secondary-default);
  border-radius: var(--border-radius-xs);
}

.tm__step-name,
.tm__step-usage {
  font-size: var(--font-size-2xs);
  line-height: var(--font-line-height-2xs);
  text-align: center;
}

.tm__step-name {
  color: var(--color-text-secondary-default);
}

.tm__step-usage {
  display: flex;
  gap: var(--scale-size-4);
  justify-content: center;
  min-height: var(--font-line-height-2xs);
  font-weight: var(--font-weight-semibold);
}

.tm__table {
  width: 100%;
  border-collapse: collapse;
}

.tm__table th {
  padding: var(--scale-size-8);
  font-weight: var(--font-weight-medium);
  text-align: left;
  color: var(--color-text-secondary-default);
  white-space: nowrap;
}

.tm__table td {
  padding: var(--scale-size-4) var(--scale-size-8);
}

.tm__table tbody tr {
  border-top: 1px solid var(--color-border-secondary-default);
}

.tm__cell {
  display: inline-flex;
  overflow: hidden;
  border: 1px solid var(--color-border-primary-default);
  border-radius: var(--border-radius-xs);
}

.tm__chip {
  display: inline-flex;
  gap: var(--scale-size-6);
  align-items: center;
  min-width: var(--scale-size-72);
  padding: var(--scale-size-4) var(--scale-size-8);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.tm__swatch {
  flex: none;
  width: var(--scale-size-16);
  height: var(--scale-size-16);
  border-radius: var(--border-radius-round);
}
</style>
