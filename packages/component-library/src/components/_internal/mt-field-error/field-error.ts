export interface FieldError {
  /** Code that is translated into a text, if there is a translation for it. */
  code?: string | number;
  /** Text that is shown when there is no translation for the code. */
  detail?: string;
  /** Values for the placeholders in the translation. */
  parameters?: object;
  meta?: { parameters?: object };
}
