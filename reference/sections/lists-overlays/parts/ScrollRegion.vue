<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { jump } from "../../../parts/motion.ts";

const props = defineProps<{ aboveFooter: boolean; frozenAt?: number | undefined }>();

const scrollRounding = 1;
const primaryButton = 0;
const pressEnds = ["mouseup", "contextmenu", "pointercancel", "blur"] as const;

const scroller = ref<HTMLElement | null>(null);
const content = ref<HTMLElement | null>(null);
const fades = ref<HTMLElement | null>(null);
const hiddenAbove = ref(false);
const hiddenBelow = ref(false);
let displayed = false;
let pressed: Element | null = null;

function measure(view: HTMLElement): void {
  hiddenAbove.value = view.scrollTop > scrollRounding;
  hiddenBelow.value = view.scrollHeight - view.clientHeight - view.scrollTop > scrollRounding;
}

function holdFrozenPosition(view: HTMLElement): void {
  if (props.frozenAt !== undefined) view.scrollTop = props.frozenAt * (view.scrollHeight - view.clientHeight);
}

function followScroll(): void {
  const view = scroller.value;
  if (!view || !displayed) return;
  holdFrozenPosition(view);
  measure(view);
}

function followSize(): void {
  const view = scroller.value;
  if (!view || !fades.value) return;
  const appears = !displayed;
  displayed = view.checkVisibility();
  if (!displayed) return;
  holdFrozenPosition(view);
  if (appears) void jump(fades.value, () => measure(view));
  else measure(view);
}

function controlAround(element: Element): Element {
  return element.closest(".rp-control") ?? element;
}

function heightClearOfFades(view: HTMLElement): number {
  const { scrollPaddingBlockStart, scrollPaddingBlockEnd } = getComputedStyle(view);
  return view.clientHeight - Number.parseFloat(scrollPaddingBlockStart) - Number.parseFloat(scrollPaddingBlockEnd);
}

function scrollClearOfFades(control: Element): void {
  if (!scroller.value) return;
  const fits = control.getBoundingClientRect().height <= heightClearOfFades(scroller.value);
  control.scrollIntoView({ block: fits ? "nearest" : "start" });
}

function followFocus(event: FocusEvent): void {
  if (!(event.target instanceof Element)) return;
  const control = controlAround(event.target);
  if (!control.contains(pressed)) scrollClearOfFades(control);
}

function followRelease(released: Element): void {
  const focused = document.activeElement;
  if (!focused || !content.value?.contains(focused)) return;
  const control = controlAround(focused);
  if (control.contains(released)) scrollClearOfFades(control);
}

function followPress(event: MouseEvent): void {
  if (event.button !== primaryButton || !(event.target instanceof Element)) return;
  const target = event.target;
  const press = new AbortController();
  const endPress = () => {
    press.abort();
    pressed = null;
    followRelease(target);
  };
  pressed = target;
  for (const end of pressEnds) window.addEventListener(end, endPress, { signal: press.signal });
}

const sizes = new ResizeObserver(followSize);
onMounted(() => {
  if (scroller.value) sizes.observe(scroller.value);
  if (content.value) sizes.observe(content.value);
});
onBeforeUnmount(() => sizes.disconnect());
</script>

<template>
  <div class="scroll-region">
    <div ref="scroller" class="scroller" @scroll="followScroll">
      <div ref="content" class="scrolled" @focusin="followFocus" @mousedown="followPress"><slot /></div>
    </div>
    <div ref="fades" class="fades" aria-hidden="true">
      <span class="fade above" :class="{ shown: hiddenAbove }" />
      <span v-if="aboveFooter" class="fade below" :class="{ shown: hiddenBelow }" />
    </div>
  </div>
</template>

<style scoped>
.scroll-region {
  position: relative;
  display: flex;
  flex-direction: column;
  min-block-size: 0;
}

.scroller {
  min-block-size: 0;
  overflow-y: auto;
  scroll-padding-block: calc(var(--space-24) + var(--ring-room));
}

.scrolled {
  overflow: clip;
}

.scroller:focus-visible {
  outline: none;
}

.fades {
  position: absolute;
  inset: 0;
  isolation: isolate;
  pointer-events: none;
}

.scroller:focus-visible + .fades {
  outline: var(--focus-width) solid var(--accent);
  outline-offset: calc(var(--focus-width) * -1);
}

.fade {
  position: absolute;
  z-index: -1;
  inset-inline: 0;
  block-size: var(--space-24);
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.fade.shown {
  opacity: 1;
}

.above {
  inset-block-start: 0;
  background: linear-gradient(to bottom, var(--lo-overlay-surface), transparent);
}

.below {
  inset-block-end: 0;
  background: linear-gradient(to top, var(--lo-overlay-surface), transparent);
}
</style>
