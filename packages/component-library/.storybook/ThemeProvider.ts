import { useGlobals } from "@storybook/preview-api";

export function ThemeProvider(Story) {
  const [globals] = useGlobals();
  const theme: "light" | "dark" = globals.theme ?? "light";

  // Not in an effect: it would run after the story has rendered, too late for its screenshot.
  document.body.setAttribute("data-theme", theme);
  // useTheme(), as in mt-app, writes the theme to the root element, which the body can't override.
  document.documentElement.setAttribute("data-theme", theme);
  document.body.style.backgroundColor = "var(--color-elevation-surface-default)";

  return Story();
}
