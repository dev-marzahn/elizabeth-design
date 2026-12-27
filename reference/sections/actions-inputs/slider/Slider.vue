<script setup lang="ts">
import { computed, ref, useId, watch, type PropType } from "vue";
import IconButton from "../../../parts/IconButton.vue";
import type { Look } from "../../../parts/states.ts";
import { fraction, placement, read, snap, spoken, valueAt, widestBound, withUnit, type Range } from "./range.ts";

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
const typed = computed(() => read(draft.value, props.range));

function syncDraft(): void {
  draft.value = String(value.value ?? "");
}

watch(value, syncDraft, { immediate: true });

const outside = computed(() => value.value !== undefined && placement(value.value, props.range) !== "within");
const startingPoint = computed(() => snap(value.value ?? props.range.min, props.range));
const atEnd = computed(() => fraction(value.value, props.range) === 1);

function commitDraft(): void {
  const edit = typed.value;
  if (edit.kind !== "unreadable") value.value = edit.kind === "number" ? edit.value : undefined;
  syncDraft();
}

function clear(): void {
  value.value = undefined;
  rail.value?.focus();
}

function moveBy(steps: number): void {
  value.value = snap(startingPoint.value + steps * props.range.step, props.range);
}

function rightToLeft(element: Element): boolean {
  return getComputedStyle(element).direction === "rtl";
}

function key(event: KeyboardEvent): void {
  if (props.disabled) return;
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
    Delete: () => (value.value = undefined),
    Backspace: () => (value.value = undefined),
  };
  const handle = keys[event.key];
  if (!handle) return;
  event.preventDefault();
  syncDraft();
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
  syncDraft();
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
      <IconButton
        v-if="value !== undefined && !disabled"
        class="clear"
        size="xs"
        icon="close"
        :label="`Clear ${label}`"
        @click="clear"
      />
      <label class="rp-control rp-sized rp-field-box amount type-body-large" :class="{ 'is-disabled': disabled }">
        <span class="digits">
          <span class="widest" aria-hidden="true">{{ widestBound(range) }}</span>
          <input
            v-model="draft"
            class="rp-bare-input"
            inputmode="decimal"
            :aria-label="`${label} in ${range.unit}`"
            :aria-invalid="typed.kind === 'unreadable' || undefined"
            placeholder="—"
            :disabled="disabled"
            @change="commitDraft"
          />
        </span>
        <span class="unit">{{ range.unit }}</span>
      </label>
    </div>
    <div
      ref="rail"
      class="rp-control rp-self-drawn rail"
      :class="[look, { unset: value === undefined, dragging, 'is-disabled': disabled }]"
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
      <span ref="track" class="track">
        <span class="fill" />
        <span class="rest" />
        <span v-if="!atEnd" class="stop" />
      </span>
      <span class="handle" />
      <span v-if="value !== undefined" class="bubble-row" aria-hidden="true">
        <span class="bubble type-label-large">{{ withUnit(value, range) }}</span>
      </span>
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

[data-density="touch"] .header {
  gap: var(--space-12);
}

.clear {
  margin-inline-start: auto;
  color: var(--text-subtle);
}

.amount {
  flex: none;
  cursor: text;
}

.digits {
  display: grid;
  font-variant-numeric: tabular-nums;
}

.digits > * {
  grid-area: 1 / 1;
}

.widest {
  visibility: hidden;
  white-space: pre;
}

.amount input {
  field-sizing: content;
  min-inline-size: 100%;
  overflow: visible;
  text-align: end;
}

.unit {
  color: var(--field-unit-ink);
}

.bounds {
  color: var(--text-muted);
}

.note {
  color: var(--text);
}

.rail {
  --ai-fraction: 0;
  --handle-room: var(--slider-handle-width);
  --handle-now: var(--slider-handle-width);
  --clearance: calc(var(--handle-room) / 2 + var(--slider-handle-gap));
  --inner-corner: calc(var(--slider-handle-width) / 2);
  --active-ink: var(--accent);
  --inactive-ink: var(--accent-container);
  display: block;
  block-size: var(--target);
  touch-action: none;
  user-select: none;
}

.rail:active,
.rail.is-pressed,
.rail.dragging {
  --handle-now: var(--slider-handle-pressed-width);
}

.track {
  position: absolute;
  inset-block-start: calc((var(--target) - var(--slider-groove)) / 2);
  inset-inline: calc(var(--handle-room) / 2);
  block-size: var(--slider-groove);
  border-radius: var(--radius-pill);
  outline: var(--focus-width) solid transparent;
  outline-offset: var(--focus-offset);
}

.fill,
.rest {
  position: absolute;
  inset-block: 0;
  background-color: var(--active-ink);
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.fill {
  inset-inline-start: 0;
  inline-size: max(0%, calc(var(--ai-fraction) * 100% - var(--clearance)));
  border-radius: var(--radius-pill);
  border-start-end-radius: var(--inner-corner);
  border-end-end-radius: var(--inner-corner);
}

.rest {
  inset-inline-end: 0;
  inline-size: max(0%, calc((1 - var(--ai-fraction)) * 100% - var(--clearance)));
  border-radius: var(--radius-pill);
  border-start-start-radius: var(--inner-corner);
  border-end-start-radius: var(--inner-corner);
  background-color: var(--inactive-ink);
}

.stop {
  position: absolute;
  inset-block-start: calc((var(--slider-groove) - var(--slider-stop)) / 2);
  inset-inline-end: calc((var(--slider-groove) - var(--slider-stop)) / 2);
  inline-size: var(--slider-stop);
  block-size: var(--slider-stop);
  border-radius: var(--radius-pill);
  background-color: var(--active-ink);
}

.handle {
  position: absolute;
  inset-block-start: calc((var(--target) - var(--slider-handle)) / 2);
  inset-inline-start: calc(var(--ai-fraction) * (100% - var(--handle-room)) + (var(--handle-room) - var(--handle-now)) / 2);
  inline-size: var(--handle-now);
  block-size: var(--slider-handle);
  border-radius: var(--radius-pill);
  background-color: var(--active-ink);
  outline: var(--focus-width) solid transparent;
  outline-offset: var(--focus-offset);
  transition:
    inset-inline-start var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.rail:focus-visible .handle,
.rail.is-focus .handle,
.rail.unset:focus-visible .track,
.rail.unset.is-focus .track {
  outline-color: var(--accent);
}

.bubble-row {
  --lead: calc((2 * var(--ai-fraction) - 1) * (100% - var(--handle-room)));
  position: absolute;
  z-index: 1;
  inset-block-end: calc((var(--target) + var(--slider-handle)) / 2 + var(--space-4));
  inset-inline: 0;
  display: flex;
  pointer-events: none;
}

.bubble-row::before,
.bubble-row::after {
  content: "";
  flex: 1 1 max(0%, var(--lead));
}

.bubble-row::after {
  --lead: calc((1 - 2 * var(--ai-fraction)) * (100% - var(--handle-room)));
}

.bubble {
  flex: none;
  padding: var(--space-4) var(--space-12);
  border-radius: var(--radius-pill);
  background-color: var(--inverse);
  color: var(--inverse-fg);
  white-space: nowrap;
  opacity: 0;
  scale: var(--overlay-from-scale);
  transform-origin: bottom center;
  transition:
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    scale var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.rail:active .bubble,
.rail.is-pressed .bubble,
.rail.dragging .bubble {
  opacity: 1;
  scale: 1;
}

.dragging .handle {
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.dragging :is(.fill, .rest) {
  transition: background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.rail.is-disabled {
  --active-ink: var(--text);
  --inactive-ink: var(--text);
}

.rail.is-disabled :is(.fill, .handle, .stop) {
  opacity: var(--disabled-alpha);
}

.rail.is-disabled .rest {
  opacity: var(--disabled-container-alpha);
}

.rail.unset :is(.fill, .handle) {
  opacity: 0;
}

.unset .rest {
  inline-size: 100%;
  border-start-start-radius: var(--radius-pill);
  border-end-start-radius: var(--radius-pill);
}
</style>
