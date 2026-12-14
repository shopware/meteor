/**
 * uses the Clipboard API to copy a string, or document.execCommand where the API is unavailable
 */
export async function copyToClipboard(stringToCopy: string): Promise<void> {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(stringToCopy);
    return;
  }

  // The textarea goes into the open modal, because the rest of the page cannot take focus there
  const container = document.activeElement?.closest("dialog, [role='dialog']") ?? document.body;
  const tempTextArea = document.createElement("textarea");
  tempTextArea.value = stringToCopy;
  container.appendChild(tempTextArea);
  tempTextArea.select();
  const wasCopied = document.execCommand("copy");
  container.removeChild(tempTextArea);

  if (!wasCopied) {
    throw new Error("Copying to the clipboard failed");
  }
}

export default {
  copyToClipboard,
};
