import { useGlobals, useEffect } from "@storybook/preview-api";

type Theme = "light" | "dark" | "light-contrast" | "dark-contrast";

export function ThemeProvider(Story) {
  const [globals] = useGlobals();
  const theme: Theme = globals.theme ?? "light";

  useEffect(() => {
    const body = document.querySelector("body");
    if (!body) throw new Error("Failed to render story: Root element not found");
    body.setAttribute("data-theme", theme.startsWith("dark") ? "dark" : "light");
    body.style.backgroundColor = "var(--color-elevation-surface-default)";

    // The toolbar decides, not the contrast setting of the operating system
    document.documentElement.setAttribute(
      "data-contrast",
      theme.endsWith("-contrast") ? "more" : "no-preference",
    );
  }, [theme]);

  return Story();
}
