import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref, type WatchSource } from "vue";

export function overflows(element: Element): boolean {
  return element.scrollWidth > element.clientWidth;
}

const subpixelRounding = 0.5;

function sticksOut(inner: Element, outer: Element): boolean {
  const inside = inner.getBoundingClientRect();
  const bounds = outer.getBoundingClientRect();
  return inside.left < bounds.left - subpixelRounding || inside.right > bounds.right + subpixelRounding;
}

export function doesNotFitIn(box: Element, area: Element): boolean {
  return sticksOut(box, area) || [...box.children].some((child) => sticksOut(child, box));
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
