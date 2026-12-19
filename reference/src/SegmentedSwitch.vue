<script setup lang="ts" generic="Value extends string">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";

const props = defineProps<{
  caption: string;
  captionAbove: boolean;
  options: readonly { readonly value: Value; readonly label: string }[];
}>();
const selected = defineModel<Value>({ required: true });

const captionId = useId();
const track = ref<HTMLElement | null>(null);
const buttons = ref<HTMLButtonElement[]>([]);
const indicator = ref<{ start: number; width: number } | null>(null);
const placed = ref(false);

function measure(): void {
  const index = props.options.findIndex((option) => option.value === selected.value);
  const button = buttons.value[index];
  const container = track.value;
  if (!button || !container) return;
  const offset = button.getBoundingClientRect().left - container.getBoundingClientRect().left - container.clientLeft;
  indicator.value = { start: offset, width: button.offsetWidth };
}

const observer = new ResizeObserver(measure);
onMounted(() => {
  if (track.value) observer.observe(track.value);
  measure();
  requestAnimationFrame(() => (placed.value = true));
});
onBeforeUnmount(() => observer.disconnect());
watch(selected, () => nextTick(measure));

function choose(index: number): void {
  const option = props.options[index];
  if (!option) return;
  selected.value = option.value;
  buttons.value[index]?.focus();
}

function step(event: KeyboardEvent): void {
  const count = props.options.length;
  const index = props.options.findIndex((option) => option.value === selected.value);
  const mirrored = getComputedStyle(event.currentTarget as Element).direction === "rtl";
  const forward = mirrored ? "ArrowLeft" : "ArrowRight";
  const backward = mirrored ? "ArrowRight" : "ArrowLeft";
  const targets: Record<string, number> = {
    [forward]: (index + 1) % count,
    ArrowDown: (index + 1) % count,
    [backward]: (index - 1 + count) % count,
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
  <div class="group" :class="{ 'caption-above': captionAbove }">
    <span :id="captionId" class="caption type-label-medium">{{ caption }}</span>
    <div ref="track" class="track" role="radiogroup" :aria-labelledby="captionId" @keydown="step">
      <span
        v-if="indicator"
        class="indicator"
        :class="{ placed }"
        aria-hidden="true"
        :style="{ translate: `${indicator.start}px 0`, inlineSize: `${indicator.width}px` }"
      />
      <button
        v-for="(option, index) in options"
        :key="option.value"
        ref="buttons"
        type="button"
        role="radio"
        class="option shell-control type-label-large"
        :aria-checked="option.value === selected"
        :tabindex="option.value === selected ? 0 : -1"
        @click="choose(index)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.group {
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.group.caption-above {
  display: grid;
  gap: var(--space-4);
}

.caption-above .track {
  display: flex;
}

.caption-above .option {
  flex: 1 1 0;
}

.caption {
  color: var(--text-muted);
}

.track {
  position: relative;
  display: inline-flex;
  padding: var(--segment-inset);
  border-radius: var(--radius-brand);
  background: var(--surface-2);
}

.indicator {
  position: absolute;
  inset-block: var(--segment-inset);
  left: 0;
  border-radius: var(--segment-radius);
  background: var(--surface);
  box-shadow: var(--shadow-soft);
}

.indicator.placed {
  transition:
    translate var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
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
  background: var(--accent);
}

.option {
  position: relative;
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border: none;
  border-radius: var(--segment-radius);
  background: none;
  color: var(--text-muted);
  overflow-wrap: anywhere;
  min-inline-size: 0;
}

[data-density="touch"] .option {
  padding-inline: var(--space-8);
}

.option[aria-checked="true"] {
  color: var(--text);
}

.option[aria-checked="false"]:hover {
  background: var(--surface);
}

.track:has([aria-checked="true"]:hover) .indicator {
  background: var(--surface-2);
}

.option[aria-checked="false"]:active,
.track:has([aria-checked="true"]:active) .indicator {
  background: var(--surface-3);
}
</style>
