<script setup lang="ts">
import { computed, type PropType } from "vue";
import { toneRules, type ButtonSize, type Tone } from "./buttons.ts";
import Icon from "./Icon.vue";
import type { IconName } from "./icons.ts";
import ProgressArc from "./ProgressArc.vue";
import type { Look } from "./states.ts";

const props = defineProps({
  tone: { type: String as PropType<Tone>, required: true },
  size: { type: String as PropType<ButtonSize>, default: "regular" },
  icon: { type: String as PropType<IconName | undefined>, default: undefined },
  raised: Boolean,
  busy: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});

const emit = defineEmits<{ press: [] }>();
const rules = computed(() => toneRules[props.tone]);
const chip = computed(() => rules.value.carriesChip && props.icon !== undefined);
</script>

<template>
  <button
    type="button"
    class="rp-control rp-reach rp-button type-label-large"
    :class="[tone, size, look, { raised, 'with-chip': chip, 'rp-fills': rules.fillsUnderPointer }]"
    :disabled="disabled"
    :aria-busy="busy || undefined"
    :aria-disabled="busy || undefined"
    @click="busy || emit('press')"
  >
    <slot name="lead" />
    <span class="label"><slot /></span>
    <span v-if="chip" class="chip">
      <ProgressArc v-if="busy" />
      <Icon v-else-if="icon" :name="icon" size="inline" />
    </span>
    <ProgressArc v-else-if="busy" />
    <Icon v-else-if="icon" :name="icon" size="inline" />
  </button>
</template>

<style scoped>
.label {
  text-decoration-line: underline;
  text-decoration-color: transparent;
  text-decoration-thickness: var(--hairline);
  text-underline-offset: var(--space-4);
  transition: text-decoration-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.inverse:hover .label,
.inverse.is-hover .label,
.inverse:active .label,
.inverse.is-pressed .label {
  text-decoration-color: currentColor;
}

.chip {
  display: grid;
  place-items: center;
  inline-size: var(--button-chip);
  block-size: var(--button-chip);
  border-radius: var(--radius-pill);
  background-color: var(--accent-chip);
}

[aria-busy="true"] {
  cursor: progress;
}
</style>
