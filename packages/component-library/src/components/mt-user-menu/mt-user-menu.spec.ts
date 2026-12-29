import { render, screen } from "@testing-library/vue";
import { userEvent } from "@testing-library/user-event";
import MtUserMenu from "./mt-user-menu.vue";
import MtActionMenuItem from "../mt-action-menu-item/mt-action-menu-item.vue";

function renderUserMenu(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return render(MtUserMenu, { props: { name: "Jane Doe", ...props }, slots });
}

async function openMenu() {
  screen.getByRole("button", { name: /Jane Doe/ }).focus();
  await userEvent.keyboard("{Enter}");

  return screen.findByRole("menu");
}

describe("mt-user-menu", () => {
  it("names the menu button after the user and the subheading", () => {
    // ACT
    renderUserMenu({ subheading: "Administrator" });

    // ASSERT
    const button = screen.getByRole("button", { name: "Jane Doe Administrator" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps the button named after the user when only the avatar is shown", () => {
    // ACT
    renderUserMenu({ compact: true, subheading: "Administrator" });

    // ASSERT
    expect(screen.getByRole("button", { name: "Jane Doe Administrator" })).toBeInTheDocument();
  });

  it("opens a menu with the entries of the default slot", async () => {
    // ARRANGE
    const onSelect = vi.fn();
    renderUserMenu(
      {},
      {
        default: {
          components: { MtActionMenuItem },
          setup: () => ({ onSelect }),
          template: `
            <mt-action-menu-item>Your profile</mt-action-menu-item>
            <mt-action-menu-item @select="onSelect">Log out</mt-action-menu-item>
          `,
        },
      },
    );

    // ACT
    const menu = await openMenu();

    // ASSERT
    const entries = screen.getAllByRole("menuitem");
    expect(entries.map((entry) => entry.textContent?.trim())).toEqual(["Your profile", "Log out"]);
    expect(menu).toContainElement(entries[1]);

    // ACT
    await userEvent.click(entries[1]);

    // ASSERT
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
