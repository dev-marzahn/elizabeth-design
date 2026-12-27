<script setup lang="ts">
import { spokenKey } from "./keys.ts";

defineProps<{ keys: readonly string[] }>();
</script>

<template>
  <span class="keys">
    <kbd v-for="key in keys" :key="key" class="key type-label-medium" :class="{ symbol: spokenKey(key) }" :title="spokenKey(key)">
      <template v-if="spokenKey(key)">
        <span aria-hidden="true">{{ key }}</span>
        <span class="rp-visually-hidden">{{ spokenKey(key) }}</span>
      </template>
      <template v-else>{{ key }}</template>
    </kbd>
  </span>
</template>

<style scoped>
.keys {
  display: inline-flex;
  gap: var(--space-4);
}

.key {
  position: relative;
  display: inline-grid;
  place-items: center;
  min-inline-size: calc(var(--type-label-medium-line-height) + 2 * var(--space-2));
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-tag);
  background-color: var(--key-fill, var(--bg-alt));
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.key.symbol {
  font-family: var(--font-ui);
}
</style>
