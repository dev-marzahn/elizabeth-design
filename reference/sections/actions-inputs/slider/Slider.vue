<script setup lang="ts">
import { computed, ref, useId, watch, type PropType } from "vue";
import { lookClass, type Look } from "../parts/look.ts";
import { fraction, placement, read, snap, spoken, valueAt, withUnit, type Range } from "./range.ts";

const props = defineProps({
  label: { type: String, required: true },
  range: { type: Object as PropType<Range>, required: true },
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const value = defineModel<number | undefined>();

const labelId = useId();
const rail = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
const dragging = ref(false);
const draft = ref("");
const unreadable = ref(false);

watch(value, (current) => {
  draft.value = current === undefined ? "" : String(current);
  unreadable.value = false;
}, { immediate: true });

const outside = computed(() => value.value !== undefined && placement(value.value, props.range) !== "within");
const startingPoint = computed(() => snap(value.value ?? props.range.min, props.range));

function commitDraft(): void {
  const typed = read(draft.value, props.range);
  if (typed.kind === "unreadable") {
    unreadable.value = true;
    return;
  }
  value.value = typed.kind === "number" ? typed.value : undefined;
}

function moveBy(steps: number): void {
  value.value = snap(startingPoint.value + steps * props.range.step, props.range);
}

function rightToLeft(element: Element): boolean {
  return getComputedStyle(element).direction === "rtl";
}

function key(event: KeyboardEvent): void {
  const { min, max, step } = props.range;
  const forward = rail.value && rightToLeft(rail.value) ? -1 : 1;
  const page = Math.max(1, Math.round((max - min) / step / 10));
  const keys: Record<string, () => void> = {
    ArrowRight: () => moveBy(forward),
    ArrowLeft: () => moveBy(-forward),
    ArrowUp: () => moveBy(1),
    ArrowDown: () => moveBy(-1),
    PageUp: () => moveBy(page),
    PageDown: () => moveBy(-page),
    Home: () => (value.value = min),
    End: () => (value.value = max),
  };
  const handle = keys[event.key];
  if (!handle) return;
  event.preventDefault();
  handle();
}

function follow(event: PointerEvent): void {
  const element = track.value;
  if (!element) return;
  const box = element.getBoundingClientRect();
  const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  value.value = valueAt(rightToLeft(element) ? 1 - share : share, props.range);
}

function grab(event: PointerEvent): void {
  if (props.disabled || event.button !== 0) return;
  rail.value?.setPointerCapture(event.pointerId);
  dragging.value = true;
  follow(event);
}

function drag(event: PointerEvent): void {
  if (dragging.value) follow(event);
}
</script>

<template>
  <div class="ai-slider">
    <div class="header">
      <span :id="labelId" class="type-label-medium">{{ label }}</span>
      <label class="ai-control ai-field-box amount type-label-large" :class="{ 'is-disabled': disabled }">
        <input
          v-model="draft"
          class="ai-bare-input"
          inputmode="decimal"
          :aria-label="`${label} in ${range.unit}`"
          :aria-invalid="unreadable || undefined"
          placeholder="Not set"
          :disabled="disabled"
          @change="commitDraft"
        />
        <span class="unit">{{ range.unit }}</span>
      </label>
    </div>
    <div
      ref="rail"
      class="ai-control rail"
      :class="[lookClass(look), { unset: value === undefined, dragging, 'is-disabled': disabled }]"
      :style="{ '--ai-fraction': fraction(value, range) }"
      role="slider"
      :tabindex="disabled ? -1 : 0"
      :aria-labelledby="labelId"
      :aria-valuemin="range.min"
      :aria-valuemax="range.max"
      :aria-valuenow="startingPoint"
      :aria-valuetext="spoken(value, range)"
      :aria-disabled="disabled || undefined"
      @keydown="key"
      @pointerdown="grab"
      @pointermove="drag"
      @pointerup="dragging = false"
      @pointercancel="dragging = false"
    >
      <span ref="track" class="track"><span class="fill" /></span>
      <span class="thumb" />
    </div>
    <div class="bounds type-body-small" aria-hidden="true">
      <span>{{ withUnit(range.min, range) }}</span>
      <span v-if="value === undefined" class="note">Not set</span>
      <span v-else-if="outside" class="note">Outside the range</span>
      <span>{{ withUnit(range.max, range) }}</span>
    </div>
  </div>
</template>

<style scoped>
.ai-slider {
  display: grid;
  gap: var(--space-4);
  min-inline-size: 0;
  color: var(--text);
}

.header,
.bounds {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
}

.amount {
  flex: none;
  cursor: text;
}

.amount input {
  field-sizing: content;
  text-align: end;
}

.amount input[aria-invalid="true"] {
  color: var(--danger-text);
}

.unit,
.bounds {
  color: var(--text-muted);
}

.note {
  color: var(--text);
}

.rail {
  --ai-fraction: 0;
  display: block;
  block-size: var(--target);
  border-radius: var(--radius-brand);
  touch-action: none;
}

.track {
  position: absolute;
  inset-block-start: calc((var(--target) - var(--slider-track)) / 2);
  inset-inline: calc(var(--slider-thumb) / 2);
  block-size: var(--slider-track);
  border-radius: var(--radius-pill);
  background-color: var(--text-subtle);
}

.fill {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  inline-size: calc(var(--ai-fraction) * 100%);
  border-radius: inherit;
  background-color: var(--accent);
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.thumb {
  position: absolute;
  inset-block-start: calc((var(--target) - var(--slider-thumb)) / 2);
  inset-inline-start: calc(var(--ai-fraction) * (100% - var(--slider-thumb)));
  inline-size: var(--slider-thumb);
  block-size: var(--slider-thumb);
  border-radius: var(--radius-pill);
  background-color: var(--accent);
  box-shadow: 0 0 0 var(--focus-offset) var(--surface);
  transition:
    inset-inline-start var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.rail:hover .thumb,
.rail.is-hover .thumb,
.rail:active .thumb,
.rail.is-pressed .thumb {
  background-color: var(--accent-hover);
}

.dragging .fill {
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.dragging .thumb {
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.unset .fill,
.unset .thumb {
  opacity: 0;
}
</style>
