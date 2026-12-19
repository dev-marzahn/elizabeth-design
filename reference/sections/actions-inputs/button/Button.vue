<script setup lang="ts">
import { computed, type PropType } from "vue";
import Icon, { type IconName } from "../parts/Icon.vue";
import { lookClass, type Look } from "../parts/look.ts";
import ProgressArc from "../parts/ProgressArc.vue";
import { toneRules, type ButtonSize, type Tone } from "./tones.ts";

const props = defineProps({
  tone: { type: String as PropType<Tone>, required: true },
  size: { type: String as PropType<ButtonSize>, default: "regular" },
  icon: { type: String as PropType<IconName>, required: true },
  raised: Boolean,
  busy: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});

const emit = defineEmits<{ press: [] }>();
const rules = computed(() => toneRules[props.tone]);
const chip = computed(() => rules.value.carriesChip);
</script>

<template>
  <button
    type="button"
    class="ai-control ai-button type-label-large"
    :class="[tone, size, lookClass(look), { raised, 'with-chip': chip, 'ai-fills': rules.fillsUnderPointer }]"
    :disabled="disabled"
    :aria-busy="busy || undefined"
    :aria-disabled="busy || undefined"
    @click="busy || emit('press')"
  >
    <span class="label"><slot /></span>
    <span v-if="chip" class="chip">
      <ProgressArc v-if="busy" />
      <Icon v-else :name="icon" size="inline" />
    </span>
    <ProgressArc v-else-if="busy" />
    <Icon v-else :name="icon" size="inline" />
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
  inline-size: var(--ai-chip);
  block-size: var(--ai-chip);
  border-radius: var(--radius-pill);
  background-color: var(--accent-chip);
}

[aria-busy="true"] {
  cursor: progress;
}
</style>
