/**
 * uses the Clipboard API to copy a string, or document.execCommand where the API is
 * unavailable or refuses, e.g. on plain http:// or in an iframe without clipboard-write
 */
export async function copyToClipboard(stringToCopy: string): Promise<void> {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(stringToCopy);
      return;
    } catch {
      // fall through to execCommand
    }
  }

  copyWithExecCommand(stringToCopy);
}

function copyWithExecCommand(stringToCopy: string): void {
  // The textarea goes into the open modal, because the rest of the page cannot take focus there
  const container = document.activeElement?.closest("dialog, [role='dialog']") ?? document.body;
  const tempTextArea = document.createElement("textarea");
  tempTextArea.value = stringToCopy;
  container.appendChild(tempTextArea);

  let wasCopied = false;
  try {
    tempTextArea.select();
    wasCopied = document.execCommand("copy");
  } finally {
    container.removeChild(tempTextArea);
  }

  if (!wasCopied) {
    throw new Error("Copying to the clipboard failed");
  }
}

/** Whether the element is in a right-to-left layout. */
export function isRightToLeft(element: Element): boolean {
  return getComputedStyle(element).direction === "rtl";
}

export default {
  copyToClipboard,
};
