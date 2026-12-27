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
    if ((overflows(child) && cutsOff(child)) || contentDoesNotFit(child, bounds)) return true;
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
  let latestRun = 0;
  let settledFor = "";

  function conditions(): string {
    const root = document.documentElement;
    return [box.value?.clientWidth, getComputedStyle(root).fontSize, root.dataset["density"]].join(" ");
  }

  async function settleFrom(start: number): Promise<void> {
    latestRun += 1;
    const run = latestRun;
    settledFor = conditions();
    index.value = start;
    await nextTick();
    while (run === latestRun && index.value < modes.length - 1 && doesNotFit()) {
      index.value += 1;
      await nextTick();
    }
  }

  const settleAgain = () => settleFrom(0);

  function settleAfterResize(): void {
    const earlierModeMayFit = conditions() !== settledFor && !doesNotFit();
    void settleFrom(earlierModeMayFit ? 0 : index.value);
  }

  const { fonts } = document;
  const settleOnceFontsArrive = () => fonts.ready.then(settleAgain);

  let frame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(settleAfterResize);
  });
  onMounted(() => {
    if (box.value) observer.observe(box.value);
    fonts.addEventListener("loading", settleOnceFontsArrive);
    void settleAgain();
    void settleOnceFontsArrive();
  });
  onBeforeUnmount(() => {
    observer.disconnect();
    fonts.removeEventListener("loading", settleOnceFontsArrive);
    cancelAnimationFrame(frame);
  });
  watch(contentChanges, settleAgain, { flush: "post" });

  return computed(() => modes[index.value] ?? modes[0]);
}
