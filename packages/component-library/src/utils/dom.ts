/**
 * uses the browser's copy function to copy a string
 */
export function copyToClipboard(stringToCopy: string): void {
  const tempTextArea = document.createElement("textarea");
  tempTextArea.value = stringToCopy;
  document.body.appendChild(tempTextArea);
  tempTextArea.select();
  document.execCommand("copy");
  document.body.removeChild(tempTextArea);
}

/** Whether the element is in a right-to-left layout. */
export function isRightToLeft(element: Element): boolean {
  return getComputedStyle(element).direction === "rtl";
}

export default {
  copyToClipboard,
};
