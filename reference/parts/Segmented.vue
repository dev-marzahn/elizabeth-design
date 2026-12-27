<script setup lang="ts" generic="Value extends string">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import type { Look } from "./states.ts";
import { motionReduced } from "./motion.ts";
import { controlSizeRules, type ControlSize } from "./sizes.ts";

const props = withDefaults(
  defineProps<{
    caption: string;
    captionHidden?: boolean;
    options: readonly Value[];
    labels?: Readonly<Record<Value, string>>;
    size?: ControlSize;
    arrangement?: "scroll" | "beside" | "fill";
    lookOn?: Value;
    look?: Look | undefined;
    disabled?: boolean;
  }>(),
  { size: "s", arrangement: "scroll" },
);
const selected = defineModel<Value>({ required: true });

const captionId = useId();
const scroller = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
const buttons = ref<HTMLButtonElement[]>([]);
const indicator = ref<{ start: number; width: number } | null>(null);
const placed = ref(false);
const shift = ref(0);
const jumping = ref(false);
const travelling = ref(false);

function activeButton(): HTMLButtonElement | undefined {
  return buttons.value[props.options.indexOf(selected.value)];
}

function measure(): void {
  const button = activeButton();
  const container = track.value;
  if (!button || !container) return;
  const start = button.getBoundingClientRect().left - container.getBoundingClientRect().left - container.clientLeft;
  indicator.value = { start, width: button.offsetWidth };
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

async function revealActive(): Promise<void> {
  const button = activeButton();
  const view = scroller.value;
  if (!button || !view || view.scrollWidth <= view.clientWidth) return;
  const before = view.scrollLeft;
  button.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  const moved = view.scrollLeft - before;
  if (moved === 0 || motionReduced()) return;
  jumping.value = true;
  shift.value = moved;
  await nextFrame();
  await nextFrame();
  jumping.value = false;
  shift.value = 0;
}

const observer = new ResizeObserver(measure);
onMounted(() => {
  if (track.value) observer.observe(track.value);
  measure();
  requestAnimationFrame(() => (placed.value = true));
});
onBeforeUnmount(() => observer.disconnect());
watch(selected, async () => {
  await nextTick();
  await revealActive();
  measure();
  travelling.value = !motionReduced();
});

function choose(index: number): void {
  const option = props.options[index];
  if (option === undefined) return;
  selected.value = option;
  buttons.value[index]?.focus({ preventScroll: true });
}

function step(event: KeyboardEvent): void {
  const count = props.options.length;
  const index = props.options.indexOf(selected.value);
  const mirrored = track.value !== null && getComputedStyle(track.value).direction === "rtl";
  const targets: Record<string, number> = {
    [mirrored ? "ArrowLeft" : "ArrowRight"]: (index + 1) % count,
    ArrowDown: (index + 1) % count,
    [mirrored ? "ArrowRight" : "ArrowLeft"]: (index - 1 + count) % count,
    ArrowUp: (index - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  const target = targets[event.key];
  if (target === undefined) return;
  event.preventDefault();
  choose(target);
}
</script>

<template>
  <div class="rp-sized segmented" :class="[size, arrangement]">
    <span :id="captionId" class="caption type-label-medium" :class="{ 'rp-visually-hidden': captionHidden }">{{ caption }}</span>
    <div ref="scroller" class="scroller">
      <div
        ref="track"
        class="track"
        :class="{ jumping }"
        :style="{ translate: `${shift}px 0` }"
        role="radiogroup"
        :aria-labelledby="captionId"
        :aria-disabled="disabled || undefined"
        @keydown="step"
      >
        <span
          v-if="indicator"
          class="indicator"
          :class="{ placed, travelling }"
          aria-hidden="true"
          :style="{ translate: `${indicator.start}px 0`, inlineSize: `${indicator.width}px` }"
          @animationend="travelling = false"
        />
        <button
          v-for="(option, index) in options"
          :key="option"
          ref="buttons"
          type="button"
          role="radio"
          class="rp-control rp-reach option"
          :class="[controlSizeRules[size].labelType, option === lookOn && look]"
          :aria-checked="option === selected"
          :tabindex="option === selected ? 0 : -1"
          :disabled="disabled"
          @click="choose(index)"
        >
          <span class="rp-state-layer" />
          {{ labels?.[option] ?? option }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.segmented {
  --tab-inset: var(--segment-inset);
  --tab-radius: var(--segment-radius);
  --reach-room: max(var(--ring-room), calc((var(--target) - var(--control-visual)) / 2));
  display: grid;
  gap: var(--space-4);
  min-inline-size: 0;
}

.segmented.xs {
  --tab-inset: var(--space-2);
  --tab-radius: var(--radius-brand);
}

.segmented.beside {
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.caption {
  color: var(--text-muted);
}

.beside .scroller,
.fill .scroller {
  overflow: visible;
}

.fill .track {
  flex: 1 1 auto;
  min-inline-size: 0;
}

.fill .option {
  flex: 1 1 0;
  padding-inline: var(--space-8);
  white-space: normal;
  overflow-wrap: anywhere;
}

.scroller {
  display: flex;
  min-inline-size: 0;
  max-inline-size: calc(100% + 2 * var(--ring-room));
  margin: calc(-1 * var(--reach-room)) calc(-1 * var(--ring-room));
  padding: var(--reach-room) var(--ring-room);
  overflow-x: auto;
  scrollbar-width: none;
}

.track {
  position: relative;
  display: inline-flex;
  flex: none;
  padding: var(--tab-inset);
  border-radius: var(--radius-medium);
  clip-path: inset(calc(-1 * var(--reach-room)) calc(-1 * var(--ring-room)));
  background-color: var(--container-high);
  transition: translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.track.jumping {
  transition: none;
}

.track[aria-disabled="true"] {
  opacity: var(--disabled-alpha);
}

.indicator {
  position: absolute;
  inset-block: var(--tab-inset);
  left: 0;
  border-radius: var(--tab-radius);
  background-color: var(--container-bright);
}

.indicator.placed {
  transition:
    translate var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    border-radius var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.track:has([aria-checked="true"]:active, [aria-checked="true"].is-pressed) .indicator {
  border-radius: var(--radius-tag);
}

.indicator::after {
  content: "";
  position: absolute;
  inset-block-end: var(--focus-offset);
  inset-inline: 0;
  margin-inline: auto;
  inline-size: var(--icon-inline);
  block-size: var(--focus-width);
  border-radius: var(--radius-pill);
  background-color: var(--accent);
}

.indicator.travelling::after {
  animation: stretch var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

@keyframes stretch {
  50% {
    inline-size: calc(2 * var(--icon-inline));
  }
}

.option {
  isolation: isolate;
  min-block-size: calc(var(--control-visual) - 2 * var(--tab-inset));
  min-inline-size: var(--target);
  padding-inline: var(--space-12);
  border: none;
  border-radius: var(--tab-radius);
  background: none;
  color: var(--text-muted);
  white-space: nowrap;
}

.option > .rp-state-layer {
  inset: calc(var(--hairline) * -1);
}

.option:is(:active, .is-pressed) {
  border-radius: var(--radius-tag);
}

.option:disabled {
  opacity: 1;
}

.option[aria-checked="true"] {
  color: var(--text);
}
</style>
