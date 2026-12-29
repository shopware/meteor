// @ts-check
import defineConfig from "stylelint-define-config";

const guidelines =
  "https://meteor.shopware.com/documentation/guidelines/components";

const name = "[a-z0-9]+(?:-[a-z0-9]+)*";
const bemClass = `^(?:mt-${name}(?:__${name})?(?:--${name})?|(?:is|has)--${name})$`;

// Attributes that reka-ui and floating-ui set, and the theme switch.
const selectableDataAttributes = [
  "state",
  "disabled",
  "highlighted",
  "orientation",
  "side",
  "align",
  "swiping",
  "theme",
];

export default defineConfig({
  extends: ["stylelint-config-recommended"],
  plugins: ["@shopware-ag/stylelint-plugin-meteor"],
  reportDescriptionlessDisables: true,
  reportInvalidScopeDisables: true,
  reportNeedlessDisables: true,
  rules: {
    // Design tokens
    "meteor/prefer-sizing-token": true,
    "meteor/prefer-background-token": true,
    "meteor/prefer-color-token": true,
    "meteor/no-primitive-token": true,
    "meteor/prefer-font-token": true,
    "meteor/prefer-border-token": true,
    "color-no-hex": [
      true,
      {
        message: `Colors come from design tokens, not from hex values. See ${guidelines}#styling`,
      },
    ],
    "color-named": [
      "never",
      {
        message: `Colors come from design tokens, not from color names. See ${guidelines}#styling`,
      },
    ],
    "function-disallowed-list": [
      ["rgb", "rgba", "hsl", "hsla"],
      {
        message: `Colors come from design tokens, not from color functions. See ${guidelines}#styling`,
      },
    ],
    "declaration-no-important": [
      true,
      { message: `No !important. See ${guidelines}#styling` },
    ],

    // Names
    "selector-class-pattern": [
      bemClass,
      {
        resolveNestedSelectors: true,
        message: `Class names follow BEM with the mt- prefix, states are is-- and has-- classes. See ${guidelines}#styling`,
      },
    ],
    "property-disallowed-list": [
      ["/^--(?!mt-)/"],
      {
        message: `A custom property starts with --mt-. See ${guidelines}#styling`,
      },
    ],

    // States
    "selector-disallowed-list": [
      ["/(^|[\\s>+~,(])\\.(is|has)--/"],
      {
        message: `A state class is chained to the class of the component, such as .mt-button.is--disabled. See ${guidelines}#styling`,
      },
    ],
    "selector-attribute-name-disallowed-list": [
      [`/^data-(?!(?:${selectableDataAttributes.join("|")})$)/`],
      {
        message: `Data attributes are not used for styling, except those that reka-ui or floating-ui set. See ${guidelines}#styling`,
      },
    ],
    "selector-pseudo-class-disallowed-list": [
      ["focus"],
      {
        message: `Focus is shown with :focus-visible. See ${guidelines}#interaction-states`,
      },
    ],

    // What Vue adds to CSS
    "declaration-property-value-no-unknown": [
      true,
      { ignoreProperties: { "/.+/": "/v-bind\\(/" } },
    ],
    "selector-pseudo-class-no-unknown": [
      true,
      { ignorePseudoClasses: ["deep", "global", "slotted"] },
    ],

    // Reports rules that style different elements, as in the Administration.
    "no-descending-specificity": null,
  },
  overrides: [
    {
      files: ["*.vue", "**/*.vue"],
      customSyntax: "postcss-html",
    },
  ],
});
