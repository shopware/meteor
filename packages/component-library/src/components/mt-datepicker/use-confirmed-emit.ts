import { watch } from "vue";

const NOTHING = Symbol("nothing");

/**
 * How closely two values are compared: "exact" as the values they are, "as-shown" by what the
 * field shows of them, which can be less than a value holds.
 */
export type Precision = "exact" | "as-shown";

/**
 * Decides which values of a picker reach its parent.
 *
 * - While the user types, the picker reads a value from every text it can, including unfinished
 *   ones such as the year 2020 for "20". Those values are held back. The last one is passed on
 *   when the user confirms the text, and dropped when they discard it.
 * - A value equal to the current one is not passed on, so a value reported twice is emitted
 *   once. The current value is the model value. After an emit it is the emitted value, until the
 *   model value changes: a parent that does not hand the emitted value back still has received it.
 * - What counts as equal depends on where a value comes from. A value the user chose, by typing
 *   or picking it, is a decision for exactly that value and is only dropped if it is the current
 *   one. A value the picker reports by itself, for example because it read its own text again,
 *   is also dropped if the field shows the same for it as for the current one.
 */
export function useConfirmedEmit<T>(options: {
  /** The value the parent hands in */
  modelValue: () => unknown;
  /** Brings a value into a form in which two values can be compared */
  toComparable: (value: unknown, precision: Precision) => string;
  emit: (value: T) => void;
}) {
  let isTyping = false;
  let typedValue: T | typeof NOTHING = NOTHING;
  let lastEmitted: T | typeof NOTHING = NOTHING;

  watch(
    options.modelValue,
    () => {
      lastEmitted = NOTHING;
    },
    { flush: "sync" },
  );

  const discardTyping = () => {
    isTyping = false;
    typedValue = NOTHING;
  };

  /**
   * Takes a value from the picker. Set `chosenByUser` for a value the user picked: it replaces
   * what they typed and is compared exactly.
   */
  const emitValue = (value: T, { chosenByUser = false }: { chosenByUser?: boolean } = {}) => {
    if (chosenByUser) {
      discardTyping();
    } else if (isTyping) {
      typedValue = value;
      return;
    }

    const precision: Precision = chosenByUser ? "exact" : "as-shown";
    const current = lastEmitted === NOTHING ? options.modelValue() : lastEmitted;
    if (options.toComparable(value, precision) === options.toComparable(current, precision)) return;

    lastEmitted = value;
    options.emit(value);
  };

  /**
   * The text changed. Only what is read from the current text can be confirmed, not a value read
   * from an earlier, shorter text.
   */
  const startTyping = () => {
    isTyping = true;
    typedValue = NOTHING;
  };

  const confirmTyping = () => {
    const value = typedValue;
    discardTyping();

    if (value !== NOTHING) emitValue(value, { chosenByUser: true });
  };

  return { emitValue, startTyping, confirmTyping, discardTyping };
}
