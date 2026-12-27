<script setup lang="ts">
defineProps<{ fallback: boolean }>();
</script>

<template>
  <span class="logo" role="img" aria-label="Provider">
    <span v-if="fallback" class="initial cf-muted type-title-small">P</span>
  </span>
</template>

<style scoped>
.logo {
  display: grid;
  grid-template-rows: 100%;
  place-items: center;
  inline-size: var(--avatar);
  block-size: var(--avatar);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand);
  background-color: var(--surface);
}
</style>
