import { effectScope, ref, type EffectScope } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useConfirmedEmit, type Precision } from "./use-confirmed-emit";

let scope: EffectScope | undefined;

afterEach(() => {
  scope?.stop();
});

// Stands in for a field that shows less than its value holds: the values of these tests are
// times such as "10:30:15", of which the field shows "10:30"
function toComparable(value: unknown, precision: Precision) {
  const shown = typeof value === "string" && precision === "as-shown" ? value.slice(0, 5) : value;

  return JSON.stringify(shown ?? null);
}

function setup(initialValue: string | null = null) {
  scope = effectScope();
  const modelValue = ref<string | null>(initialValue);
  const emit = vi.fn();
  const confirmedEmit = scope.run(() =>
    useConfirmedEmit<string | null>({
      modelValue: () => modelValue.value,
      toComparable,
      emit,
    }),
  )!;

  return { ...confirmedEmit, modelValue, emit };
}

// These tests describe the helper, not the picker: which values reach a parent of the picker, and
// when, is defined in mt-datepicker.spec.ts with a real picker and a user. If the picker stops
// using this helper, its tests go with it.
describe("useConfirmedEmit", () => {
  it("passes on a value that differs from the model value", () => {
    const { emitValue, emit } = setup("a");

    emitValue("b");

    expect(emit).toHaveBeenCalledExactlyOnceWith("b");
  });

  it("does not pass on the model value", () => {
    const { emitValue, emit } = setup("a");

    emitValue("a");

    expect(emit).not.toHaveBeenCalled();
  });

  it("passes on a value once while the parent has not handed it back", () => {
    const { emitValue, emit } = setup("a");

    emitValue("b");
    emitValue("b");

    expect(emit).toHaveBeenCalledOnce();
  });

  it("passes on a value again after the model value changed", () => {
    const { emitValue, emit, modelValue } = setup("a");

    emitValue("b");
    modelValue.value = "c";
    emitValue("b");

    expect(emit).toHaveBeenCalledTimes(2);
  });

  it("passes on the earlier value again when the parent kept it", () => {
    const { emitValue, emit } = setup("a");

    emitValue("b");
    emitValue("a");

    expect(emit.mock.calls).toEqual([["b"], ["a"]]);
  });

  describe("a value the picker reports by itself", () => {
    it("is not passed on when the field shows the same for it as for the model value", () => {
      const { emitValue, emit } = setup("10:30:15");

      emitValue("10:30:00");

      expect(emit).not.toHaveBeenCalled();
    });

    it("is passed on when the field shows something else for it", () => {
      const { emitValue, emit } = setup("10:30:15");

      emitValue("10:31:00");

      expect(emit).toHaveBeenCalledExactlyOnceWith("10:31:00");
    });
  });

  describe("a value the user chose", () => {
    it("is passed on although the field shows the same for it as for the model value", () => {
      const { emitValue, emit } = setup("10:30:15");

      emitValue("10:30:00", { chosenByUser: true });

      expect(emit).toHaveBeenCalledExactlyOnceWith("10:30:00");
    });

    it("is not passed on when it is exactly the model value", () => {
      const { emitValue, emit } = setup("10:30:15");

      emitValue("10:30:15", { chosenByUser: true });

      expect(emit).not.toHaveBeenCalled();
    });

    // The second value only is a case of its own: for the first, the report is dropped already
    // because the field shows the same for it as for the model value
    it.each(["10:30:00", "10:45:00"])(
      "is passed on once when the picker reports %s again by itself",
      (chosen) => {
        const { emitValue, emit } = setup("10:30:15");

        emitValue(chosen, { chosenByUser: true });
        emitValue(chosen);

        expect(emit).toHaveBeenCalledExactlyOnceWith(chosen);
      },
    );
  });

  describe("while the user types", () => {
    it("holds values back and passes on the last one when the text is confirmed", () => {
      const { emitValue, startTyping, confirmTyping, emit } = setup();

      startTyping();
      emitValue("2");
      startTyping();
      emitValue("20");
      expect(emit).not.toHaveBeenCalled();

      confirmTyping();

      expect(emit).toHaveBeenCalledExactlyOnceWith("20");
    });

    it("drops the held value when the text is discarded", () => {
      const { emitValue, startTyping, discardTyping, confirmTyping, emit } = setup();

      startTyping();
      emitValue("20");
      discardTyping();
      confirmTyping();

      expect(emit).not.toHaveBeenCalled();
    });

    it("forgets a value read from an earlier text", () => {
      const { emitValue, startTyping, confirmTyping, emit } = setup();

      startTyping();
      emitValue("20");
      startTyping();
      confirmTyping();

      expect(emit).not.toHaveBeenCalled();
    });

    it("passes values on directly again once the text is confirmed", () => {
      const { emitValue, startTyping, confirmTyping, emit } = setup();

      startTyping();
      confirmTyping();
      emitValue("b");

      expect(emit).toHaveBeenCalledExactlyOnceWith("b");
    });

    // Typing a value is choosing it
    it("passes on a confirmed text although the field shows the same for it as for the model value", () => {
      const { emitValue, startTyping, confirmTyping, emit } = setup("10:30:15");

      startTyping();
      emitValue("10:30:00");
      confirmTyping();

      expect(emit).toHaveBeenCalledExactlyOnceWith("10:30:00");
    });

    it("does not pass on a confirmed text that is exactly the model value", () => {
      const { emitValue, startTyping, confirmTyping, emit } = setup("10:30:15");

      startTyping();
      emitValue("10:30:15");
      confirmTyping();

      expect(emit).not.toHaveBeenCalled();
    });

    it("passes on a value the user picks right away, in place of the typed one", () => {
      const { emitValue, startTyping, confirmTyping, emit } = setup();

      startTyping();
      emitValue("typed");
      emitValue("picked", { chosenByUser: true });
      expect(emit).toHaveBeenCalledExactlyOnceWith("picked");

      confirmTyping();

      expect(emit).toHaveBeenCalledOnce();
    });
  });
});
