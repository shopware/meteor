import { Comment, Fragment, Text, isVNode, onBeforeUpdate, type VNodeChild } from "vue";

/** A slot function as exposed by `useSlots()` or typed via `defineSlots()`. */
type SlotLike = (...args: any[]) => unknown;

export function hasSlotContent(slot: SlotLike | undefined | null, props: any = {}) {
  return !isEmpty(slot?.(props) as VNodeChild);
}

/**
 * Returns a function that reads a value from slots once per render of the calling component:
 * rendering a slot to inspect it is costly, and what it shows only changes with a new render.
 */
export function useRenderCache<T>(read: () => T): () => T {
  let cached: { value: T } | undefined;

  onBeforeUpdate(() => {
    cached = undefined;
  });

  return () => (cached ??= { value: read() }).value;
}

/**
 * Comments (left by `v-if`), empty text and fragments (rendered by `v-for`) whose children
 * are all empty render nothing.
 */
function isEmpty(node: VNodeChild): boolean {
  if (Array.isArray(node)) return node.every(isEmpty);
  if (!isVNode(node)) return node == null || typeof node === "boolean" || node === "";
  if (node.type === Fragment) return isEmpty(node.children as VNodeChild);

  return node.type === Comment || (node.type === Text && !node.children?.length);
}
