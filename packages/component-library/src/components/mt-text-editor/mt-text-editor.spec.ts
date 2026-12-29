import { render, waitFor } from "@testing-library/vue";
import type { Editor } from "@tiptap/vue-3";
import MtTextEditor from "./mt-text-editor.vue";

describe("mt-text-editor", () => {
  it("reports a change that is made while the editor is still starting", async () => {
    // ARRANGE
    const handler = vi.fn();
    render(MtTextEditor, {
      props: { modelValue: "<p>World</p>", "onUpdate:modelValue": handler },
    });
    await waitFor(() => {
      expect(document.querySelector(".tiptap")).toBeInTheDocument();
    });

    // ACT
    // Typing needs a real browser, so the text is added through the editor
    const { editor } = document.querySelector<HTMLElement & { editor: Editor }>(".tiptap")!;
    editor.commands.insertContent("Hello ");

    // ASSERT
    await waitFor(() => {
      expect(handler).toHaveBeenCalledWith("<p>Hello World</p>");
    });
  });
});
