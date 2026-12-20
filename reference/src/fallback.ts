import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref, type WatchSource } from "vue";

const scrollWidthRounding = 1;
const boundingRectRounding = 0.5;

export const scrollsByDesign = "rp-scroll-x";
const visuallyHidden = "rp-visually-hidden";

export function overflows(element: Element): boolean {
  return element.scrollWidth > element.clientWidth + scrollWidthRounding;
}

function sticksOut(inside: DOMRect, bounds: DOMRect): boolean {
  return inside.width > 0 && (inside.left < bounds.left - boundingRectRounding || inside.right > bounds.right + boundingRectRounding);
}

function cutsOff(element: Element): boolean {
  return getComputedStyle(element).overflowX !== "visible";
}

function contentDoesNotFit(element: Element, bounds: DOMRect): boolean {
  for (const child of element.children) {
    if (child.classList.contains(visuallyHidden)) continue;
    if (sticksOut(child.getBoundingClientRect(), bounds)) return true;
    if (child.classList.contains(scrollsByDesign)) continue;
    if ((cutsOff(child) && overflows(child)) || contentDoesNotFit(child, bounds)) return true;
  }
  return false;
}

export function sampleDoesNotFit(sample: Element, cell: Element, area: Element): boolean {
  const bounds = sample.getBoundingClientRect();
  return (
    sticksOut(bounds, cell.getBoundingClientRect()) ||
    sticksOut(bounds, area.getBoundingClientRect()) ||
    overflows(sample) ||
    contentDoesNotFit(sample, bounds)
  );
}

export function useFallbackLayout<Mode extends string>(
  modes: readonly [Mode, ...Mode[]],
  box: Ref<HTMLElement | null>,
  doesNotFit: () => boolean,
  contentChanges: WatchSource,
) {
  const index = ref(0);
  const overflowWidths: number[] = [];

  function settle(): void {
    const element = box.value;
    if (!element) return;
    const width = element.clientWidth;
    if (doesNotFit()) {
      if (index.value === modes.length - 1) return;
      overflowWidths[index.value] = width;
      index.value += 1;
    } else if (index.value > 0 && width > (overflowWidths[index.value - 1] ?? 0)) {
      index.value -= 1;
    }
  }

  let frame: number | undefined;
  const observer = new ResizeObserver(() => {
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      settle();
    });
  });
  onMounted(() => {
    if (box.value) observer.observe(box.value);
    settle();
  });
  onBeforeUnmount(() => {
    observer.disconnect();
    if (frame !== undefined) cancelAnimationFrame(frame);
  });
  watch(index, () => nextTick(settle), { flush: "post" });
  watch(contentChanges, () => {
    overflowWidths.length = 0;
    index.value = 0;
    void nextTick(settle);
  }, { flush: "post" });

  return computed(() => modes[index.value] ?? modes[0]);
}
