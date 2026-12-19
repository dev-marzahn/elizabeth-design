<script lang="ts">
export type ChoiceKind = "switch" | "checkbox" | "radio";
export type ChoiceValue = "off" | "on" | "mixed";
</script>

<script setup lang="ts">
import type { PropType } from "vue";
import { lookClass, type Look } from "../parts/look.ts";

defineProps({
  kind: { type: String as PropType<ChoiceKind>, required: true },
  value: { type: String as PropType<ChoiceValue>, required: true },
  label: { type: String, required: true },
  name: { type: String as PropType<string | undefined>, default: undefined },
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const emit = defineEmits<{ change: [checked: boolean] }>();

function changed(event: Event): void {
  if (event.target instanceof HTMLInputElement) emit("change", event.target.checked);
}
</script>

<template>
  <label class="ai-control ai-fills choice" :class="[kind, value, lookClass(look)]">
    <span class="label type-body-large">{{ label }}</span>
    <input
      class="ai-visually-hidden"
      :type="kind === 'radio' ? 'radio' : 'checkbox'"
      :role="kind === 'switch' ? 'switch' : undefined"
      :name="name"
      :checked="value === 'on'"
      :indeterminate="value === 'mixed'"
      :disabled="disabled"
      @change="changed"
    />
    <span class="mark" aria-hidden="true">
      <span v-if="kind === 'switch'" class="knob"><span class="thumb" /></span>
      <svg v-else-if="kind === 'checkbox'" class="tick" viewBox="0 0 24 24">
        <path :d="value === 'mixed' ? 'M6 12h12' : 'm5 12.5 4.5 4.5L19 7.5'" />
      </svg>
      <span v-else class="dot" />
    </span>
  </label>
</template>

<style scoped>
.choice {
  --ai-direction: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border-radius: var(--radius-brand);
  color: var(--text);
}

.choice:dir(rtl) {
  --ai-direction: -1;
}

.mark {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  inline-size: var(--choice-size);
  block-size: var(--choice-size);
  border: var(--focus-width) solid var(--text-subtle);
  background-color: var(--surface-2);
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.on .mark,
.mixed .mark {
  border-color: var(--accent);
  background-color: var(--accent);
}

.on:hover .mark,
.on.is-hover .mark,
.on:active .mark,
.on.is-pressed .mark,
.mixed:hover .mark,
.mixed.is-hover .mark,
.mixed:active .mark,
.mixed.is-pressed .mark {
  border-color: var(--accent-hover);
  background-color: var(--accent-hover);
}

.checkbox .mark {
  border-radius: var(--radius-tag);
}

.radio .mark {
  border-radius: var(--radius-pill);
}

.switch .mark {
  inline-size: var(--switch-width);
  block-size: var(--switch-height);
  border-radius: var(--radius-pill);
}

.knob {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  transition: translate var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.on .knob {
  translate: calc((var(--switch-width) - var(--switch-height)) * var(--ai-direction)) 0;
}

.thumb {
  inline-size: var(--switch-thumb-off);
  block-size: var(--switch-thumb-off);
  border-radius: var(--radius-pill);
  background-color: var(--text-subtle);
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    block-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.on .thumb {
  inline-size: var(--switch-thumb-on);
  block-size: var(--switch-thumb-on);
  background-color: var(--accent-fg);
}

.tick {
  inline-size: 100%;
  block-size: 100%;
  fill: none;
  stroke: var(--accent-fg);
  stroke-width: var(--focus-width);
  stroke-linecap: round;
  stroke-linejoin: round;
}

.tick,
.dot {
  scale: 0;
  opacity: 0;
  transition:
    scale var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.dot {
  inline-size: var(--choice-dot);
  block-size: var(--choice-dot);
  border-radius: var(--radius-pill);
  background-color: var(--accent-fg);
}

.on .tick,
.mixed .tick,
.on .dot {
  scale: 1;
  opacity: 1;
}
</style>
