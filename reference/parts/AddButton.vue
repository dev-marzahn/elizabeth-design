<script setup lang="ts">
import { computed, type PropType } from "vue";
import { sizeRules, type ButtonSize } from "./buttons.ts";
import Icon from "./Icon.vue";
import type { Look } from "./states.ts";

const props = defineProps({
  size: { type: String as PropType<ButtonSize>, default: "s" },
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const emit = defineEmits<{ press: [] }>();
const rules = computed(() => sizeRules[props.size]);
</script>

<template>
  <button
    type="button"
    class="add-button rp-control rp-reach rp-fills rp-bare"
    :class="[size, look, rules.labelType]"
    :disabled="disabled"
    @click="emit('press')"
  >
    <Icon name="plus" :size="rules.icon" />
    <slot />
  </button>
</template>

<style scoped>
.add-button {
  --control-visual: var(--button-s);
  --control-inline: var(--target);
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-8);
  inline-size: 100%;
  min-block-size: var(--control-visual);
  padding-inline: var(--space-16);
  border: var(--hairline) dashed var(--border-strong);
  border-radius: var(--radius-brand);
  color: var(--text);
  text-align: start;
  transition: background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.add-button.xs {
  --control-visual: var(--button-xs);
  gap: var(--space-4);
  padding-inline: var(--space-12);
}

.add-button.m {
  --control-visual: var(--button-m);
  gap: var(--space-12);
  padding-inline: var(--space-24);
  border-radius: var(--radius-brand-lg);
}
</style>
