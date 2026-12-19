<script setup lang="ts">
defineProps({ hollow: { type: Boolean, default: false } });
</script>

<template>
  <span class="slot" :class="{ hollow }" aria-hidden="true"><span class="dot" /></span>
</template>

<style scoped>
.slot {
  display: grid;
  flex: none;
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

.hollow {
  background-color: transparent;
}

.hollow .dot {
  background-color: transparent;
  box-shadow: inset 0 0 0 var(--space-2) var(--text-subtle);
}
</style>
