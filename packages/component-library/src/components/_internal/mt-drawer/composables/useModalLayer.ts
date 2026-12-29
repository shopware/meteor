import { onMounted, onScopeDispose, shallowRef, watch, type Ref } from "vue";
import { useEventListener } from "@vueuse/core";
import { getTabbables } from "@/utils/focus";

/**
 * Marks an element at the top of the body that stays usable while a modal layer is open, such as
 * the snackbar host, whose notifications show above an open drawer.
 */
export const OVERLAY_ATTRIBUTE = "data-mt-overlay";

export interface UseModalLayerOptions {
  /** The element that acts as the modal panel. It receives the focus while the layer is active. */
  panel: Readonly<Ref<HTMLElement | null>>;
  /** Whether the layer is active: the panel holds the focus and the page behind it is inert. */
  active: Readonly<Ref<boolean>>;
  /**
   * Called when Escape is pressed inside the panel, or while the focus is lost to the page,
   * and nothing handled it already. Only the topmost active layer is called.
   */
  onEscape: () => void;
  /** The elements outside the panel that become inert while the layer is active. */
  inertTargets?: () => Iterable<Element | null | undefined>;
}

/** The active layers in activation order; only the last one handles Escape. */
const activeLayers: symbol[] = [];

/** How many active layers keep an element inert; elements that were inert before are never tracked. */
const inertReferences = new WeakMap<Element, number>();

function acquireInert(element: Element): boolean {
  const references = inertReferences.get(element);

  if (references === undefined) {
    if (element.hasAttribute("inert")) return false;

    element.setAttribute("inert", "");
  }

  inertReferences.set(element, (references ?? 0) + 1);
  return true;
}

function releaseInert(element: Element) {
  const references = inertReferences.get(element);
  if (references === undefined) return;

  if (references > 1) {
    inertReferences.set(element, references - 1);
    return;
  }

  inertReferences.delete(element);
  element.removeAttribute("inert");
}

function wrapTab(event: KeyboardEvent, root: HTMLElement) {
  const tabbables = getTabbables(root);

  if (tabbables.length === 0) {
    event.preventDefault();
    root.focus();
    return;
  }

  const first = tabbables[0];
  const last = tabbables[tabbables.length - 1];
  const current = document.activeElement;

  if (event.shiftKey && (current === first || current === root)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Modal behavior for a panel: while active, the panel holds the focus, Tab stays inside it, Escape
 * closes it and the elements outside it are inert. Escape is handled by the topmost layer only,
 * inside the panel or while the focus is lost, so overlays teleported to the body keep their own
 * keys.
 */
export function useModalLayer(options: UseModalLayerOptions): void {
  const layer = Symbol("mt-modal-layer");
  const isActivated = shallowRef(false);
  let acquired: Element[] = [];
  let previousFocus: HTMLElement | null = null;

  function onEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (activeLayers[activeLayers.length - 1] !== layer) return;

    const panel = options.panel.value;
    const target = event.target;
    const isFocusLost =
      target === document || target === document.body || target === document.documentElement;
    if (!panel || !(isFocusLost || (target instanceof Node && panel.contains(target)))) return;

    event.preventDefault();
    options.onEscape();
  }

  function activate() {
    if (isActivated.value) return;
    isActivated.value = true;

    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    activeLayers.push(layer);

    for (const element of options.inertTargets?.() ?? []) {
      if (element && acquireInert(element)) acquired.push(element);
    }

    options.panel.value?.focus({ preventScroll: true });
  }

  function deactivate() {
    if (!isActivated.value) return;
    isActivated.value = false;

    activeLayers.splice(activeLayers.indexOf(layer), 1);
    acquired.forEach(releaseInert);
    acquired = [];

    const target = previousFocus;
    previousFocus = null;

    // Only while the focus is still in the panel or lost, not after it moved on, for example to the
    // content when the panel disappeared.
    const active = document.activeElement;
    const isFocusInLayer =
      !active || active === document.body || Boolean(options.panel.value?.contains(active));

    if (target?.isConnected && isFocusInLayer) target.focus({ preventScroll: true });
  }

  // Focusing an element that is still inert or hidden has no effect.
  watch(
    options.active,
    (isActive, wasActive) => {
      if (isActive) activate();
      else if (wasActive) deactivate();
    },
    { flush: "post" },
  );

  onMounted(() => {
    if (options.active.value) activate();
  });

  onScopeDispose(deactivate);

  // Only while the layer is active, so an overlay that listened first can handle Escape before it.
  useEventListener(() => (isActivated.value ? document : undefined), "keydown", onEscape);

  useEventListener(options.panel, "keydown", (event: KeyboardEvent) => {
    if (event.key === "Tab" && isActivated.value && options.panel.value) {
      wrapTab(event, options.panel.value);
    }
  });
}
