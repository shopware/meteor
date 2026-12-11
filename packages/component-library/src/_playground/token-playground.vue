<template>
  <div class="pg">
    <p class="pg__legend">
      <span class="pg__dot" /> marks a token that no component uses yet. The first column reacts to
      hover and press, the others show one state each.
    </p>

    <section v-for="section in sections" :key="section.title" class="pg__section">
      <h2 class="pg__title">{{ section.title }}</h2>
      <p class="pg__hint">{{ section.hint }}</p>

      <div
        v-for="group in groups"
        :key="group.name"
        class="pg__row"
        :class="`pg__row--${section.kind}`"
        :style="variables(group)"
      >
        <div class="pg__name">{{ group.name }}</div>

        <div v-for="state in section.states" :key="state" class="pg__cell">
          <div class="pg__stage" :class="{ 'pg__stage--floating': section.kind === 'inverse' }">
            <button
              v-if="section.kind === 'fill' || section.kind === 'ghost'"
              type="button"
              class="pg-button"
              :class="[`pg-button--${section.kind}`, `is-${state}`]"
              :disabled="state === 'disabled'"
            >
              <mt-icon :name="group.icon" size="12" />
              <span>{{ group.label }}</span>
            </button>

            <span
              v-else
              class="pg-text"
              :class="[`pg-text--${section.kind}`, `is-${state}`]"
              :tabindex="state === 'live' ? 0 : undefined"
            >
              <mt-icon class="pg-text__icon" :name="group.icon" size="16" />
              <span>{{ group.label }} message</span>
            </span>
          </div>

          <ul class="pg__tokens">
            <li v-for="token in tokensOf(section.kind, group, state)" :key="token">
              <span v-if="!used.has(token)" class="pg__dot" title="Not used by a component yet" />
              {{ token.replace("--color-", "") }}
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import MtIcon from "../components/mt-icon/mt-icon.vue";

type Kind = "fill" | "ghost" | "surface" | "tinted" | "inverse";
type State = "live" | "default" | "hover" | "pressed" | "disabled";
type Group = { name: string; interaction: string; icon: string; label: string };

const groups: Group[] = [
  { name: "brand", interaction: "primary", icon: "solid-info-circle", label: "Info" },
  { name: "critical", interaction: "critical", icon: "solid-times-circle", label: "Critical" },
  {
    name: "attention",
    interaction: "attention",
    icon: "solid-exclamation-triangle",
    label: "Attention",
  },
  { name: "positive", interaction: "positive", icon: "solid-check-circle", label: "Positive" },
  { name: "accent", interaction: "accent", icon: "solid-sparkles", label: "Accent" },
];

const allStates: State[] = ["live", "default", "hover", "pressed", "disabled"];

const sections: { title: string; hint: string; kind: Kind; states: State[] }[] = [
  {
    title: "Interaction",
    hint: "Filled button with a white label.",
    kind: "fill",
    states: allStates,
  },
  {
    title: "Ghost",
    hint: "Text and border on the surface. Hover fills it with the status background.",
    kind: "ghost",
    states: ["live", "default", "hover", "disabled"],
  },
  {
    title: "Text and icon on the surface",
    hint: "Colored text next to its icon on the default surface.",
    kind: "surface",
    states: allStates,
  },
  {
    title: "Text and icon on the status background",
    hint: "The same on the tinted background, with the status border.",
    kind: "tinted",
    states: allStates,
  },
  {
    title: "Inverse",
    hint: "Colored text on the floating surface, as in a tooltip or snackbar.",
    kind: "inverse",
    states: ["default"],
  },
];

const sources = import.meta.glob("../components/**/*.vue", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const used = new Set(
  Object.values(sources)
    .join("\n")
    .match(/--color-[a-z0-9-]+/g) ?? [],
);

function variables(group: Group) {
  const token = (role: string, name: string, state: string) =>
    `var(--color-${role}-${name}-${state})`;
  const entries: [string, string][] = [];

  for (const state of ["default", "hover", "pressed", "disabled"]) {
    entries.push([`--pg-fill-${state}`, token("interaction", group.interaction, state)]);
    entries.push([`--pg-text-${state}`, token("text", group.name, state)]);
    entries.push([`--pg-icon-${state}`, token("icon", group.name, state)]);
  }

  entries.push(["--pg-text-inverse", token("text", group.name, "inverse")]);
  entries.push(["--pg-border-default", token("border", group.name, "default")]);
  entries.push(["--pg-border-disabled", token("border", group.name, "disabled")]);
  entries.push(["--pg-background", token("background", group.name, "default")]);

  return Object.fromEntries(entries);
}

function tokensOf(kind: Kind, group: Group, state: State): string[] {
  const { name, interaction } = group;
  const states = state === "live" ? ["default", "hover", "pressed"] : [state];

  if (kind === "fill") {
    return states.map((item) => `--color-interaction-${interaction}-${item}`);
  }

  if (kind === "inverse") return [`--color-text-${name}-inverse`];

  if (kind === "ghost") {
    if (state === "disabled") {
      return [`--color-text-${name}-disabled`, `--color-border-${name}-disabled`];
    }

    return [
      `--color-text-${name}-default`,
      `--color-border-${name}-default`,
      ...(state === "default" ? [] : [`--color-background-${name}-default`]),
    ];
  }

  return [
    ...states.flatMap((item) => [`--color-text-${name}-${item}`, `--color-icon-${name}-${item}`]),
    ...(kind === "tinted"
      ? [
          `--color-background-${name}-default`,
          `--color-border-${name}-${state === "disabled" ? "disabled" : "default"}`,
        ]
      : []),
  ];
}
</script>

<style scoped>
.pg {
  padding: var(--scale-size-24);
  font-family: var(--font-family-body);
  color: var(--color-text-primary-default);
  background: var(--color-elevation-surface-default);
}

.pg__legend,
.pg__hint {
  margin: 0;
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary-default);
}

.pg__section {
  margin-top: var(--scale-size-32);
}

.pg__title {
  margin: 0 0 var(--scale-size-4);
  font-size: var(--font-size-m);
  font-weight: var(--font-weight-semibold);
}

.pg__row {
  display: grid;
  grid-template-columns: 88px repeat(5, minmax(0, 1fr));
  gap: var(--scale-size-12);
  align-items: start;
  padding: var(--scale-size-12) 0;
  border-bottom: 1px solid var(--color-border-secondary-default);
}

.pg__name {
  padding-top: var(--scale-size-12);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.pg__stage {
  display: flex;
  align-items: center;
  min-height: var(--scale-size-48);
}

.pg__stage--floating {
  width: max-content;
  padding: 0 var(--scale-size-16);
  border-radius: var(--border-radius-xs);
  background: var(--color-elevation-floating-default);
}

.pg__tokens {
  margin: var(--scale-size-4) 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--font-size-2xs);
  line-height: var(--font-line-height-2xs);
  color: var(--color-text-secondary-default);
  overflow-wrap: anywhere;
}

.pg__dot {
  display: inline-block;
  width: var(--scale-size-6);
  height: var(--scale-size-6);
  margin-right: var(--scale-size-2);
  border-radius: var(--border-radius-round);
  background: var(--color-icon-accent-default);
}

.pg-button {
  display: inline-flex;
  align-items: center;
  gap: var(--scale-size-8);
  height: var(--scale-size-32);
  padding: 0 var(--scale-size-16);
  border: 1px solid transparent;
  border-radius: var(--border-radius-button);
  font: inherit;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition:
    color 0.15s ease-out,
    background-color 0.15s ease-out,
    border-color 0.15s ease-out;
}

.pg-button--fill {
  color: var(--color-static-white);
  background: var(--pg-fill-default);
}

.pg-button--fill.is-hover,
.pg-button--fill.is-live:hover {
  background: var(--pg-fill-hover);
}

.pg-button--fill.is-pressed,
.pg-button--fill.is-live:active {
  background: var(--pg-fill-pressed);
}

.pg-button--fill.is-disabled {
  background: var(--pg-fill-disabled);
  cursor: not-allowed;
}

/* mt-button fades the content of a disabled button */
.pg-button--fill.is-disabled > * {
  opacity: 0.4;
}

.pg-button--ghost {
  color: var(--pg-text-default);
  border-color: var(--pg-border-default);
  background: transparent;
}

.pg-button--ghost.is-hover,
.pg-button--ghost.is-live:hover {
  background: var(--pg-background);
}

.pg-button--ghost.is-disabled {
  color: var(--pg-text-disabled);
  border-color: var(--pg-border-disabled);
  cursor: not-allowed;
}

.pg-text {
  display: inline-flex;
  align-items: center;
  gap: var(--scale-size-8);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  color: var(--pg-text-default);
  transition: color 0.15s ease-out;
}

.pg-text__icon {
  color: var(--pg-icon-default);
  transition: color 0.15s ease-out;
}

.pg-text.is-live {
  cursor: pointer;
}

.pg-text.is-hover,
.pg-text.is-live:hover {
  color: var(--pg-text-hover);
}

.pg-text:is(.is-hover, .is-live:hover) .pg-text__icon {
  color: var(--pg-icon-hover);
}

.pg-text.is-pressed,
.pg-text.is-live:active {
  color: var(--pg-text-pressed);
}

.pg-text:is(.is-pressed, .is-live:active) .pg-text__icon {
  color: var(--pg-icon-pressed);
}

.pg-text.is-disabled {
  color: var(--pg-text-disabled);
}

.pg-text.is-disabled .pg-text__icon {
  color: var(--pg-icon-disabled);
}

.pg-text--tinted {
  padding: var(--scale-size-8) var(--scale-size-12);
  border: 1px solid var(--pg-border-default);
  border-radius: var(--border-radius-xs);
  background: var(--pg-background);
}

.pg-text--tinted.is-disabled {
  border-color: var(--pg-border-disabled);
}

.pg-text--inverse {
  color: var(--pg-text-inverse);
}

.pg-text--inverse .pg-text__icon {
  color: var(--pg-text-inverse);
}
</style>
