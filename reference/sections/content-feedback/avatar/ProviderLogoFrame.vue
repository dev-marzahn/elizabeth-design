<script setup lang="ts">
defineProps<{ fallback: boolean }>();
</script>

<template>
  <span class="logo" role="img" aria-label="Provider">
    <span v-if="fallback" class="cf-muted type-title-small">P</span>
  </span>
</template>

<style scoped>
.logo {
  display: grid;
  place-items: center;
  inline-size: var(--avatar-dense);
  block-size: var(--avatar-dense);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand);
  background-color: var(--surface);
}
</style>
