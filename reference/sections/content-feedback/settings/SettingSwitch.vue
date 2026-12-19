<script setup lang="ts">
defineProps<{ on: boolean }>();
</script>

<template>
  <span class="track" :class="{ on }" aria-hidden="true">
    <span class="thumb" />
  </span>
</template>

<style scoped>
.track {
  position: relative;
  display: block;
  flex: none;
  inline-size: calc(var(--target-dense) + var(--space-20));
  block-size: var(--target-dense);
  border: var(--space-2) solid var(--border-strong);
  border-radius: var(--radius-pill);
  background-color: var(--surface-3);
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.thumb {
  position: absolute;
  inset-block: 0;
  inset-inline-start: var(--space-6);
  inline-size: var(--icon-inline);
  block-size: var(--icon-inline);
  margin-block: auto;
  border-radius: var(--radius-pill);
  background-color: var(--text-muted);
  transition:
    inset-inline-start var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    block-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.on {
  border-color: var(--accent);
  background-color: var(--accent);
}

.on .thumb {
  inset-inline-start: calc(100% - var(--icon-default) - var(--space-2));
  inline-size: var(--icon-default);
  block-size: var(--icon-default);
  background-color: var(--accent-fg);
}
</style>
