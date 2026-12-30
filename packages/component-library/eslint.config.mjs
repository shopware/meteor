// @ts-check

import eslint from "@eslint/js";
import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import storybook from "eslint-plugin-storybook";
import tseslint from "typescript-eslint";
import vitest from "@vitest/eslint-plugin";
import globals from "globals";
import pluginVue from "eslint-plugin-vue";
import vueScopedCss from "eslint-plugin-vue-scoped-css";
import vueA11y from "eslint-plugin-vuejs-accessibility";
import eslintConfigPrettier from "eslint-config-prettier";

const guidelines =
  "https://meteor.shopware.com/documentation/guidelines/components";

/**
 * Presets report some of their rules as warnings. A warning does not fail the
 * check, so every rule a preset switches on is reported as an error.
 *
 * @param {any[]} configs
 */
function asErrors(configs) {
  return configs.map((config) => {
    if (!config.rules) return config;

    return {
      ...config,
      rules: Object.fromEntries(
        Object.entries(config.rules).map(([name, entry]) => {
          const severity = Array.isArray(entry) ? entry[0] : entry;
          if (severity !== "warn" && severity !== 1) return [name, entry];

          return [
            name,
            Array.isArray(entry) ? ["error", ...entry.slice(1)] : "error",
          ];
        }),
      ),
    };
  });
}

const nativeEvents = pluginVue.rules["no-shadow-native-events"];

/**
 * `vue/no-shadow-native-events` without the three events a field declares
 * itself, because they fire on its input and not on its root element.
 */
const meteor = {
  rules: {
    "no-shadow-native-events": {
      meta: { type: "problem", schema: [] },
      /** @param {any} context */
      create(context) {
        return nativeEvents.create(
          Object.create(context, {
            report: {
              /** @param {any} descriptor */
              value({ loc, data: { name } }) {
                if (["change", "focus", "blur"].includes(name)) return;

                context.report({
                  loc,
                  message: `"${name}" is a native event. A listener reaches the root element by itself, so a component only declares a native event when that cannot work. See ${guidelines}#native-events`,
                });
              },
            },
          }),
        );
      },
    },
  },
};

export default tseslint.config([
  {
    ignores: [
      "*.d.ts",
      "!.storybook/",
      "node_modules/",
      "dist/",
      "storybook-static/",
      "playwright-report/",
    ],
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
  },
  {
    files: ["**/src/**/*.{ts,js}"],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    extends: asErrors([
      eslint.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      ...pluginVue.configs["flat/recommended"],
      comments.recommended,
    ]),
    files: ["**/*.{ts,js,vue}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.browser,
      parserOptions: {
        parser: tseslint.parser,
        projectService: true,
        extraFileExtensions: [".vue"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      eqeqeq: "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@typescript-eslint/method-signature-style": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
        },
      ],
      // A typed prop already says that it can be undefined.
      "vue/require-default-prop": "off",

      // ESLint reads a `.vue` import as `any`, so these five rules would
      // report every use of a component. Vue's own config switches them off.
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      // Components guard against values from apps without TypeScript.
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-floating-promises": [
        "error",
        {
          allowForKnownSafeCalls: [
            { from: "package", name: "nextTick", package: "@vue/runtime-core" },
          ],
        },
      ],
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        {
          allowAny: false,
          allowBoolean: false,
          allowNever: false,
          allowNullish: false,
          allowNumber: true,
          allowRegExp: false,
        },
      ],
      "@eslint-community/eslint-comments/require-description": [
        "error",
        { ignore: ["eslint-enable"] },
      ],
    },
  },
  {
    // Plain TypeScript files use no component, so the five rules work there.
    files: ["src/**/*.ts"],
    ignores: ["**/*.spec.ts", "**/*.stories.ts"],
    rules: {
      "@typescript-eslint/no-unsafe-argument": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
    },
  },
  {
    // Rules that need type information only run on the library source.
    extends: [tseslint.configs.disableTypeChecked],
    files: ["**/*.{ts,js,vue}"],
    ignores: ["src/**"],
  },
  {
    // The rules of the component guidelines that a linter can check.
    extends: asErrors([
      ...vueA11y.configs["flat/recommended"],
      ...vueScopedCss.configs["flat/recommended"],
    ]),
    files: ["src/**/*.vue"],
    plugins: { meteor },
    rules: {
      // Component code: every component is written the same way
      "vue/block-lang": ["error", { script: { lang: "ts" } }],
      "vue/component-api-style": ["error", ["script-setup"]],
      "vue/define-props-declaration": ["error", "type-based"],
      "vue/define-emits-declaration": ["error", "type-literal"],
      "vue/define-macros-order": [
        "error",
        {
          order: [
            "defineOptions",
            "defineModel",
            "defineProps",
            "defineEmits",
            "defineSlots",
          ],
        },
      ],
      "vue/require-macro-variable-name": "error",
      "vue/prefer-define-options": "error",
      "vue/require-explicit-slots": "error",

      // Files and names
      "vue/match-component-file-name": [
        "error",
        { extensions: ["vue"], shouldMatchCase: false },
      ],
      "vue/component-name-in-template-casing": [
        "error",
        "kebab-case",
        { registeredComponentsOnly: false },
      ],

      // Props
      "vue/require-prop-comment": ["error", { type: "JSDoc" }],
      "vue/no-restricted-props": [
        "error",
        {
          name: "/^(is|has|enable|disable|hide|allow)[A-Z]/",
          message: `A boolean prop is a positive adjective without a prefix, such as "loading", "closable" or "showIcon". See ${guidelines}#booleans`,
        },
        {
          name: "/^(small|medium|large)$/",
          message: `A size is a value of the "size" prop, not a boolean. See ${guidelines}#options`,
        },
        {
          name: "/^(title|subtitle|headline)$/",
          message: `Use "heading" and "subheading". See ${guidelines}#text`,
        },
        {
          name: "/^default[A-Z]/",
          message: `There are no default-* props. A value that is passed without v-model is the starting value. See ${guidelines}#state`,
        },
        {
          name: "modelValue",
          message: `Declare a v-model with defineModel(). See ${guidelines}#state`,
        },
      ],

      // Slots
      "vue/slot-name-casing": ["error", "kebab-case"],
      "vue/no-restricted-syntax": [
        "error",
        {
          selector:
            "VElement[name='slot'] > VStartTag > VAttribute[directive=false][key.name='name'][value.value=/(^|-)(left|right|front|back|before|after)($|-)/]",
          message: `A slot is named after the part it fills, not after where it sits. Use "prefix", "suffix" or "<part>-start" and "<part>-end". See ${guidelines}#slots`,
        },
      ],

      // Events
      "vue/custom-event-name-casing": [
        "error",
        "kebab-case",
        { ignores: ["/^update:/"] },
      ],
      "meteor/no-shadow-native-events": "error",

      // State
      "vue/no-define-model-default": "error",
      "vue/prefer-v-model": "error",

      // Styling
      "vue/enforce-style-attribute": ["error", { allow: ["scoped"] }],
      "vue/no-restricted-class": [
        "error",
        "/^(?!mt-|is--|has--|visually-hidden$).+/",
      ],
      "vue/no-static-inline-styles": "error",
      // vue/enforce-style-attribute checks the same.
      "vue-scoped-css/enforce-style-type": "off",

      // Accessibility. A label belongs to its control by `for` or by nesting.
      "vuejs-accessibility/label-has-for": [
        "error",
        { required: { some: ["nesting", "id"] } },
      ],

      // Built-in texts
      "vue/no-bare-strings-in-template": "error",
      "vue/no-useless-mustaches": "error",
      "vue/no-useless-v-bind": "error",

      // Mistakes and dead code
      "vue/eqeqeq": "error",
      "vue/no-console": ["error", { allow: ["warn", "error"] }],
      "vue/html-button-has-type": "error",
      "vue/no-template-target-blank": "error",
      "vue/no-duplicate-attr-inheritance": "error",
      "vue/no-empty-component-block": "error",
      "vue/no-import-compiler-macros": "error",
      "vue/no-props-shadow": "error",
      "vue/no-ref-object-reactivity-loss": "error",
      "vue/no-setup-props-reactivity-loss": "error",
      "vue/no-undef-components": "error",
      "vue/no-undef-directives": "error",
      "vue/no-undef-properties": "error",
      "vue/no-unused-emit-declarations": "error",
      "vue/no-unused-properties": "error",
      "vue/no-unused-refs": "error",
      "vue/no-use-v-else-with-v-for": "error",
      "vue/require-typed-ref": "error",
    },
  },
  {
    // mt-icon renders the SVG markup of the bundled icon kit, not user content.
    files: ["src/components/mt-icon/mt-icon.vue"],
    rules: {
      "vue/no-v-html": "off",
    },
  },
  ...asErrors(storybook.configs["flat/recommended"]),
  {
    files: ["**/*.spec.{ts,js}"],
    plugins: { vitest },
    rules: {
      ...asErrors([vitest.configs.recommended])[0].rules,
      // Vitest takes a message as the second argument.
      "vitest/valid-expect": ["error", { maxArgs: 2 }],
      "no-restricted-imports": ["error", "@vue/test-utils"],
    },
  },
  {
    // Tests assert on elements they know exist, stub callbacks and pass
    // mocked methods to expect().
    files: ["**/*.spec.{ts,js}", "**/*.stories.ts"],
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-empty-function": "off",
      "@typescript-eslint/unbound-method": "off",
    },
  },
  eslintConfigPrettier,
]);
