<script setup lang="ts">
import Icon from "../../../parts/Icon.vue";
import type { InteractionFlag } from "../../../parts/states.ts";
import type { Choice } from "./choices.ts";

withDefaults(defineProps<{ choice: Choice; current: boolean; flags?: readonly InteractionFlag[] }>(), { flags: () => [] });
defineEmits<{ pick: [] }>();
</script>

<template>
  <button type="button" role="radio" class="rp-control rp-fills choice-row" :class="flags" :aria-checked="current" @click="$emit('pick')">
    <span class="text">
      <span class="label type-label-large">{{ choice.label }}</span>
      <span v-if="choice.detail" class="detail type-body-small">{{ choice.detail }}</span>
    </span>
    <Icon name="check" class="check" :class="{ on: current }" />
  </button>
</template>

<style scoped>
.choice-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-12);
  inline-size: 100%;
  min-block-size: var(--target);
  padding-block: var(--space-4);
  padding-inline: var(--space-12);
  border: none;
  border-radius: var(--radius-brand);
  background: transparent;
  color: var(--text);
  text-align: start;
}

.text {
  display: grid;
}

.detail {
  color: var(--text-muted);
}

.check {
  color: var(--accent-text);
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.check.on {
  opacity: 1;
}
</style>
