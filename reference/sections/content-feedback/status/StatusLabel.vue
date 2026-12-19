<script setup lang="ts">
import type { PropType } from "vue";
import { statusTone, type Status } from "./statuses.ts";

defineProps({ status: { type: String as PropType<Status>, required: true } });
</script>

<template>
  <span class="status" :class="`cf-tone-${statusTone[status]}`">
    <span class="slot" aria-hidden="true"><span class="dot" /></span>
    <span class="word type-label-large">{{ status }}</span>
  </span>
</template>

<style scoped>
.status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-6);
}

.slot {
  display: grid;
  place-items: center;
  inline-size: var(--space-14);
  block-size: var(--space-14);
  border-radius: var(--radius-pill);
  background-color: var(--tone-soft);
  transition: background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.dot {
  inline-size: var(--space-8);
  block-size: var(--space-8);
  border-radius: var(--radius-pill);
  background-color: var(--tone-text);
  box-shadow: inset 0 0 0 var(--space-2) var(--tone-text);
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    box-shadow var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.word {
  color: var(--tone-text);
  transition: color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.cf-tone-unconfigured .slot {
  background-color: transparent;
}

.cf-tone-unconfigured .dot {
  background-color: transparent;
  box-shadow: inset 0 0 0 var(--space-2) var(--text-subtle);
}

.cf-tone-unconfigured .word {
  color: var(--text-muted);
}
</style>
