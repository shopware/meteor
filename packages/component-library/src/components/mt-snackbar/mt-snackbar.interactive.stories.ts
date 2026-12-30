import { expect } from "@storybook/test";
import { waitUntil } from "@/_internal/test-helper";

import meta from "./mt-snackbar.stories";
import type { MtSnackbarMeta, MtSnackbarStory } from "./mt-snackbar.stories";
import { useSnackbar } from "./composables/use-snackbar";

export default {
  ...meta,
  title: "Components/Snackbar/Interaction tests",
  tags: ["!autodocs"],
} as MtSnackbarMeta;

export const VisualTestDefault: MtSnackbarStory = {
  name: "Render snackbars",
  play: async () => {
    const { addSnackbar } = useSnackbar();

    // Clear all snackbars
    document.querySelectorAll(".mt-snackbar-notification").forEach((snackbar) => {
      snackbar.remove();
    });

    // Add snackbars
    addSnackbar({
      message: "Default snackbar message",
    });

    addSnackbar({
      message: "Success snackbar message",
      variant: "success",
    });

    addSnackbar({
      message: "Error snackbar message",
      variant: "error",
    });

    addSnackbar({
      message: "Progress snackbar message",
      variant: "progress",
    });

    // Wait until all four snackbars are rendered
    await waitUntil(() => document.querySelectorAll('[role="alert"], [role="log"]').length >= 4);

    // Check snackbars contain the correct text
    const defaultSnackbar = document.querySelector(".mt-snackbar-notification");
    const alertSnackbar = document.querySelector(".mt-snackbar-notification--success");
    const errorSnackbar = document.querySelector(".mt-snackbar-notification--error");
    const progressSnackbar = document.querySelector(".mt-snackbar-notification--progress");

    expect(defaultSnackbar?.textContent).toBe("Default snackbar message");
    expect(alertSnackbar?.textContent).toBe("Success snackbar message");
    expect(errorSnackbar?.textContent).toBe("Error snackbar message");
    expect(progressSnackbar?.textContent).toContain("Progress snackbar message");
  },
};
