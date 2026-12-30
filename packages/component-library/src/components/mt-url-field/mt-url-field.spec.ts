import { defineComponent } from "vue";
import { describe, expect, it, vi } from "vitest";
import MtUrlField from "./mt-url-field.vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";

describe("mt-url-field", () => {
  it("hides the protcol in the input when re-rendering", async () => {
    // ARRANGE
    const { rerender } = render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com",
      },
    });

    // ACT
    await rerender({
      modelValue: "http://www.example.com",
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");
  });

  it("shows the domain to the user", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "www.example.com",
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");
  });

  it("shows the domain without the protocol to the user", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com",
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");
  });

  it("updates the domain when the user types", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");

    expect(handler).toHaveBeenCalledTimes(16);
    expect(handler).toHaveBeenNthCalledWith(1, "https://w");
    expect(handler).toHaveBeenNthCalledWith(16, "https://www.shopware.com");
  });

  it("preserves IP address input without rewriting numeric hosts", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "192.168.1.1");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("192.168.1.1");
    expect(handler).toHaveBeenLastCalledWith("https://192.168.1.1");
  });

  it("keeps the host when input begins with a leading slash", async () => {
    // ARRANGE — protocol-relative or path-style input should not strip the host
    render(MtUrlField, {
      props: { modelValue: "//example.com" },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("example.com");
  });

  it("does not autocomplete partial IP addresses while typing", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT — type a partial IP and check intermediate state is preserved
    await userEvent.type(screen.getByRole("textbox"), "192.168");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("192.168");
    expect(handler).toHaveBeenLastCalledWith("https://192.168");
  });

  it("preserves IPv6 address input without normalizing the literal", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    // `[` is a special key descriptor in userEvent — escape with `[[`
    await userEvent.type(screen.getByRole("textbox"), "[[2001:db8::1]");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("[2001:db8::1]");
    expect(handler).toHaveBeenLastCalledWith("https://[2001:db8::1]");
  });

  it("keeps the input in sync while an IPv6 literal is still being typed", async () => {
    // ARRANGE — intermediate states like `[2001:db8::` are not valid URLs;
    // the field must not throw or drop the user's keystrokes.
    render(MtUrlField, {
      props: { modelValue: "" },
    });

    // ACT — `[` is escaped as `[[` for userEvent
    await userEvent.type(screen.getByRole("textbox"), "[[2001:db8::");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("[2001:db8::");
  });

  it("keeps internationalized domain names intact while typing", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "müller-test.de");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("müller-test.de");
    expect(handler).toHaveBeenLastCalledWith("https://xn--mller-test-9db.de");
  });

  it("keeps the port while typing", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT — `localhost:443` is the default https port, which the URL parser drops mid-typing
    await userEvent.type(screen.getByRole("textbox"), "localhost:4433");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("localhost:4433");
    expect(handler).toHaveBeenLastCalledWith("https://localhost:4433");
  });

  it("shows the normalized value after the input loses focus", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "http://www.shopware.com/");
    await userEvent.tab();

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
    expect(screen.getByRole("button")).toHaveTextContent("http://");
  });

  it("emits the normalized value with the change event", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        onChange: handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "http://www.shopware.com/");
    await userEvent.tab();

    // ASSERT
    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith("www.shopware.com");
  });

  it("shows a value set from outside while the user is typing", async () => {
    // ARRANGE
    const { rerender } = render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com");

    // ACT
    await rerender({
      modelValue: "https://www.example.com",
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");
  });

  it("moves a pasted protocol into the protocol button right away", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.paste("http://www.shopware.com/");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
    expect(screen.getByRole("button")).toHaveTextContent("http://");
  });

  it("moves a typed protocol into the protocol button right away", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "http://www.shopware.com");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
    expect(screen.getByRole("button")).toHaveTextContent("http://");
  });

  it("cleans up a pasted URL that matches the current value", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "https://www.shopware.com",
      },
    });

    // ACT — the normalized value stays the same, so nothing re-renders the input
    await userEvent.tripleClick(screen.getByRole("textbox"));
    await userEvent.paste("https://www.shopware.com/");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
  });

  it("shows the normalized value when text is entered without focus", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    // ACT — autofill changes the input without focusing it, so no blur follows
    await fireEvent.update(screen.getByRole("textbox"), "www.shopware.com/");

    // ASSERT
    expect(screen.getByRole("textbox")).not.toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
  });

  it("shows the normalized value after the user commits with the enter key", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com/");

    // ACT — the browser fires a change event on enter, while the input keeps the focus
    await fireEvent.change(screen.getByRole("textbox"));

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
  });

  it("shows the normalized value when the field gets disabled while the user is typing", async () => {
    // ARRANGE
    const { rerender } = render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com/");

    // ACT — a focused input that gets disabled does not fire a blur event
    await rerender({
      disabled: true,
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
  });

  it("shows the normalized value when the protocol is toggled while the user is typing", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "",
      },
    });

    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com/");

    // ACT — a tap on a touch device toggles the protocol without moving the focus
    await fireEvent.click(screen.getByRole("button"));

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveValue("www.shopware.com");
  });

  it("keeps the protocol chosen with the toggle when the user continues typing", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    await userEvent.type(screen.getByRole("textbox"), "http://example.com");

    // ACT — a tap on a touch device toggles the protocol without moving the focus
    await fireEvent.click(screen.getByRole("button"));
    await userEvent.keyboard("x");

    // ASSERT
    expect(screen.getByRole("button")).toHaveTextContent("https://");
    expect(handler).toHaveBeenLastCalledWith("https://example.comx");
  });

  it("emits the change event for a URL with a lone percent sign", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "",
        onChange: handler,
      },
    });

    // ACT — `%` without two hex digits is not valid percent-encoding
    await userEvent.type(screen.getByRole("textbox"), "example.com/100%");
    await userEvent.tab();

    // ASSERT
    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith("example.com/100%");
    expect(screen.getByRole("textbox")).toHaveValue("example.com/100%");
  });

  it("updates the domain when the user types and then focuses another element", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "",
        onChange: handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com");
    await userEvent.tab();

    // ASSERT
    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith("www.shopware.com");
  });

  it("can be marked as required", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        required: true,
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toBeRequired();
  });

  it("is not required to be filled out by default", async () => {
    // ARRANGE
    render(MtUrlField);

    // ASSERT
    expect(screen.getByRole("textbox")).not.toBeRequired();
  });

  it("has the correct placeholder", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        placeholder: "www.example.com",
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "www.example.com");
  });

  it("gets focused when the user clicks on the label", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        label: "URL",
      },
    });

    // ACT
    await userEvent.click(screen.getByText("URL"));

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("can be identified on the server by its name when submitting a form", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        name: "url",
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveAttribute("name", "url");
  });

  it("has a helptext", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        helpText: "This is a helptext",
      },
    });

    // ACT
    await userEvent.tab();

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
    expect(screen.getByRole("tooltip")).toHaveTextContent("This is a helptext");
  });

  it("does not change the value when the field is disabled and the user types", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "www.example.com",
        disabled: true,
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");
    expect(screen.getByRole("textbox")).toBeDisabled();

    expect(handler).not.toHaveBeenCalled();
  });

  it("does not emit an onUpdate:modelValue event when removing focus from the input", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "www.example.com",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.tab();

    // ASSERT
    expect(handler).not.toHaveBeenCalled();
  });

  it("cannot be switched to the http protocol when the field is disabled", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com",
        disabled: true,
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("button"));

    // ARRANGE
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByRole("button")).toHaveTextContent("https://");

    expect(handler).not.toHaveBeenCalled();
  });

  it("can be changed to the http protocol when the user clicks on the https protocol button", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("button"));

    // ASSERT
    expect(screen.getByRole("button")).toHaveTextContent("http://");

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenNthCalledWith(1, "http://www.example.com");
  });

  it("can be changed to the https protocol when the user clicks on the http protocol button", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtUrlField, {
      props: {
        modelValue: "http://www.example.com",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("button"));

    // ASSERT
    expect(screen.getByRole("button")).toHaveTextContent("https://");

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenNthCalledWith(1, "https://www.example.com");
  });

  it("displays the http protocol when the url is a unsecure url", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "http://www.example.com",
      },
    });

    // ASSERT
    expect(screen.getByRole("button")).toHaveTextContent("http://");
  });

  it("shows the https protocol when the url is a secure url", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com",
      },
    });

    // ASSERT
    expect(screen.getByRole("button")).toHaveTextContent("https://");
  });

  it("emits an inheritance-remove event when linking the inheritance", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        label: "URL",
        isInheritanceField: true,
        isInherited: true,
        "onInheritance-remove": handler,
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("button", { name: "Unlink inheritance" }));

    // ASSERT
    expect(handler).toHaveBeenCalledOnce();
  });

  it("emits an inheritance-restore event when linking the inheritance", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        label: "URL",
        isInheritanceField: true,
        isInherited: false,
        "onInheritance-restore": handler,
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("button", { name: "Link inheritance" }));

    // ASSERT
    expect(handler).toHaveBeenCalledOnce();
  });

  it("does not update the value when inheritance is linked", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        isInheritanceField: true,
        isInherited: true,
        modelValue: "www.example.com",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com");
    await userEvent.tab();

    // ASSERT
    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");

    expect(handler).not.toHaveBeenCalled();
  });

  it("does update the value when inheritance is unlinked", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        isInheritanceField: true,
        isInherited: false,
        modelValue: "",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "www.shopware.com");

    // ASSERT
    expect(screen.getByRole("textbox")).not.toBeDisabled();

    expect(handler).toHaveBeenCalledTimes(16);
    expect(handler).toHaveBeenNthCalledWith(1, "https://w");
    expect(handler).toHaveBeenNthCalledWith(16, "https://www.shopware.com");
  });

  it("does not change the http protocol when the field's inheritance is linked", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        isInheritanceField: true,
        isInherited: true,
        modelValue: "http://www.example.com",
        "onUpdate:modelValue": handler,
      },
    });

    // ACT
    await userEvent.click(screen.getByRole("button"));

    // ASSERT
    expect(screen.getByRole("button")).toHaveTextContent("http://");
    expect(screen.getByRole("button")).toBeDisabled();

    expect(handler).not.toHaveBeenCalled();
  });

  it("removes the URL search parameters", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com?foo=bar",
        omitUrlSearch: true,
        "onUpdate:modelValue": handler,
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");

    expect(handler).not.toHaveBeenCalled();
  });

  it("does not remove the URL search parameters by default", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com?foo=bar",
        "onUpdate:modelValue": handler,
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com/?foo=bar");

    expect(handler).not.toHaveBeenCalled();
  });

  it("omits the URL hash", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com#foo",
        omitUrlHash: true,
        "onUpdate:modelValue": handler,
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");

    expect(handler).not.toHaveBeenCalled();
  });

  it("does not remove the URL hash by default", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com#foo",
        "onUpdate:modelValue": handler,
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com/#foo");

    expect(handler).not.toHaveBeenCalled();
  });

  it("trims trailing whitespace of the URL", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "www.example.com  ",
        "onUpdate:modelValue": handler,
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("www.example.com");

    expect(handler).not.toHaveBeenCalled();
  });

  it("handles umlaute", async () => {
    // ARRANGE
    const handler = vi.fn();

    render(MtUrlField, {
      props: {
        modelValue: "localhost/h%C3%A4ndler",
        "onUpdate:modelValue": handler,
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("localhost/händler");

    expect(handler).not.toHaveBeenCalled();
  });

  it("copies the full URL and says so", async () => {
    // ARRANGE
    // The browser allows writing to the clipboard
    Object.defineProperty(navigator, "permissions", {
      value: {
        query: () => Promise.resolve(Object.assign(new EventTarget(), { state: "granted" })),
      },
      configurable: true,
    });
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");

    render(MtUrlField, {
      props: {
        modelValue: "https://www.example.com",
        copyable: true,
      },
    });

    // ACT
    await user.click(screen.getByRole("button", { name: "Copy URL to clipboard" }));

    // ASSERT
    expect(await screen.findByRole("button", { name: "Copied URL to clipboard" })).toBeVisible();
    expect(writeText).toHaveBeenCalledWith("https://www.example.com");
  });

  it("displays a hint passed via the hint prop", () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        hint: "Hint from prop",
      },
    });

    // ASSERT
    expect(screen.getByText("Hint from prop")).toBeVisible();
  });

  it("renders markup passed via the hint slot", () => {
    // ARRANGE
    render(MtUrlField, {
      slots: {
        hint: '<span data-testid="custom-hint">Hint from slot</span>',
      },
    });

    // ASSERT
    expect(screen.getByTestId("custom-hint")).toBeVisible();
    expect(screen.getByTestId("custom-hint")).toHaveTextContent("Hint from slot");
  });

  it("does not render a hint when neither prop nor slot is provided", () => {
    // ARRANGE
    const { container } = render(MtUrlField);

    // ASSERT
    expect(container.querySelector(".mt-field-hint")).not.toBeInTheDocument();
  });

  it("forwards the autocomplete prop to the input", async () => {
    // ARRANGE
    render(MtUrlField, {
      props: {
        autocomplete: "off",
      },
    });

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveAttribute("autocomplete", "off");
  });
});

describe("mt-url-field with v-model", () => {
  const Host = defineComponent({
    components: { Field: MtUrlField },
    data: () => ({ url: "" }),
    template: `
      <Field v-model="url" />
      <output>{{ url }}</output>
    `,
  });

  it("keeps internationalized domain names intact while typing", async () => {
    // ARRANGE
    render(Host);

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "müller-test.de");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("müller-test.de");
    expect(screen.getByRole("status")).toHaveTextContent("https://xn--mller-test-9db.de");
  });

  it("keeps the port while typing", async () => {
    // ARRANGE
    render(Host);

    // ACT
    await userEvent.type(screen.getByRole("textbox"), "localhost:4433");

    // ASSERT
    expect(screen.getByRole("textbox")).toHaveValue("localhost:4433");
    expect(screen.getByRole("status")).toHaveTextContent("https://localhost:4433");
  });
});

describe("mt-url-field conditional hint", () => {
  const Host = defineComponent({
    components: { Field: MtUrlField },
    props: {
      showHint: { type: Boolean, default: false },
      hint: { type: String, default: null },
    },
    template: `
      <Field :hint="hint">
        <template v-if="showHint" #hint>
          <span data-testid="custom-hint">Original value</span>
        </template>
      </Field>
    `,
  });

  it("renders a hint slot added after mounting and removes it again", async () => {
    const { container, rerender } = render(Host);

    expect(container.querySelector(".mt-field-hint")).not.toBeInTheDocument();

    await rerender({ showHint: true });
    expect(screen.getByTestId("custom-hint")).toBeVisible();

    await rerender({ showHint: false });
    expect(container.querySelector(".mt-field-hint")).not.toBeInTheDocument();
  });

  it("removes a hint slot that was present when mounting", async () => {
    const { container, rerender } = render(Host, { props: { showHint: true } });

    expect(screen.getByTestId("custom-hint")).toBeVisible();

    await rerender({ showHint: false });
    expect(container.querySelector(".mt-field-hint")).not.toBeInTheDocument();
  });

  it("falls back to the hint prop when the slot is removed", async () => {
    const { rerender } = render(Host, { props: { hint: "Hint from prop" } });

    expect(screen.getByText("Hint from prop")).toBeVisible();

    await rerender({ showHint: true });
    expect(screen.getByTestId("custom-hint")).toBeVisible();
    expect(screen.queryByText("Hint from prop")).not.toBeInTheDocument();

    await rerender({ showHint: false });
    expect(screen.getByText("Hint from prop")).toBeVisible();
  });
});
