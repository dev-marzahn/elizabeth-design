<script lang="ts">
export type ChoiceKind = "switch" | "checkbox" | "radio";
export type ChoiceValue = "off" | "on" | "mixed";
</script>

<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import type { Look } from "../../../parts/states.ts";
import SwitchMark from "../../../parts/SwitchMark.vue";

defineProps({
  kind: { type: String as PropType<ChoiceKind>, required: true },
  value: { type: String as PropType<ChoiceValue>, required: true },
  label: { type: String, required: true },
  name: { type: String as PropType<string | undefined>, default: undefined },
  icons: Boolean,
  invalid: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const emit = defineEmits<{ change: [checked: boolean] }>();

function changed(event: Event): void {
  if (event.target instanceof HTMLInputElement) emit("change", event.target.checked);
}
</script>

<template>
  <label class="rp-control choice" :class="[kind, value, look, { invalid }]">
    <span class="label type-body-large">{{ label }}</span>
    <input
      class="rp-visually-hidden"
      :type="kind === 'radio' ? 'radio' : 'checkbox'"
      :role="kind === 'switch' ? 'switch' : undefined"
      :name="name"
      :checked="value === 'on'"
      :indeterminate="value === 'mixed'"
      :aria-invalid="invalid || undefined"
      :disabled="disabled"
      @change="changed"
    />
    <SwitchMark v-if="kind === 'switch'" :on="value === 'on'" :icons="icons" standalone />
    <span v-else class="mark" aria-hidden="true">
      <span class="halo" />
      <Icon v-if="kind === 'checkbox'" class="tick" :name="value === 'mixed' ? 'dash' : 'check'" />
      <span v-else class="dot" />
    </span>
  </label>
</template>

<style scoped>
.choice {
  --mark-on: var(--accent);
  --mark-off: var(--text-muted);
  --mark-layer: var(--text);
  --mark-content: var(--accent-fg);
  --mark-rest: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  isolation: isolate;
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  color: var(--text);
}

.choice::before {
  content: none;
}

.choice.invalid {
  --mark-on: var(--danger);
  --mark-off: var(--danger-text);
  --mark-layer: var(--danger-text);
  --mark-content: var(--on-danger);
}

.mark {
  --mark: var(--choice-size);
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  inline-size: var(--mark);
  block-size: var(--mark);
  border: var(--focus-width) solid var(--mark-off);
  outline: var(--focus-width) solid transparent;
  outline-offset: var(--focus-offset);
  background-color: var(--mark-rest);
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.choice:is(:has(:focus-visible), .is-focus) .mark {
  outline-color: var(--accent);
}

.halo {
  position: absolute;
  z-index: -1;
  inline-size: var(--target);
  block-size: var(--target);
  border-radius: var(--radius-pill);
  background-color: var(--mark-layer);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.on .halo,
.mixed .halo {
  background-color: var(--mark-on);
}

.choice:is(:hover, .is-hover) .halo {
  opacity: var(--state-layer-hover);
}

.choice:is(:has(:focus-visible), .is-focus) .halo {
  opacity: var(--state-layer-focus);
}

.choice:is(:active, .is-pressed) .halo {
  opacity: var(--state-layer-pressed);
}

.checkbox.on .mark,
.mixed .mark {
  border-color: var(--mark-on);
  background-color: var(--mark-on);
}

.radio.on .mark {
  border-color: var(--mark-on);
}

.checkbox .mark {
  border-radius: var(--radius-tag);
}

.radio .mark {
  --mark: var(--choice-radio);
  border-radius: var(--radius-pill);
}

.mark .tick {
  inline-size: 100%;
  block-size: 100%;
  color: var(--mark-content);
}

.mark .tick,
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
  background-color: var(--mark-on);
}

.on .tick,
.mixed .tick,
.on .dot {
  scale: 1;
  opacity: 1;
}

.choice:has(:disabled) {
  opacity: 1;
}

.choice:has(:disabled) > .label {
  opacity: var(--disabled-alpha);
}

.choice:has(:disabled) .mark {
  --mark-on: var(--text);
  --mark-off: var(--text);
  --mark-content: var(--surface);
  --mark-rest: transparent;
  opacity: var(--disabled-alpha);
}
</style>
