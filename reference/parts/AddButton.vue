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
    class="add-button rp-control rp-reach rp-edged"
    :class="[size, look, rules.labelType]"
    :disabled="disabled"
    @click="emit('press')"
  >
    <span class="rp-state-layer" />
    <Icon name="plus" :size="rules.icon" />
    <slot />
  </button>
</template>

<style scoped>
.add-button {
  --control-visual: var(--control-s);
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
  background-color: transparent;
  color: var(--text);
  text-align: start;
}

.add-button.xs {
  --control-visual: var(--control-xs);
  gap: var(--space-4);
  padding-inline: var(--space-12);
}

.add-button.m {
  --control-visual: var(--control-m);
  gap: var(--space-12);
  padding-inline: var(--space-24);
  border-radius: var(--radius-brand-lg);
}
</style>
