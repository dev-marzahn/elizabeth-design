<script setup lang="ts">
defineProps<{ keys: readonly string[] }>();
</script>

<template>
  <span class="ai-kbd">
    <kbd v-for="key in keys" :key="key" class="key type-label-medium">{{ key }}</kbd>
  </span>
</template>

<style scoped>
.ai-kbd {
  display: inline-flex;
  gap: var(--space-4);
}

.key {
  padding: var(--space-2) var(--space-6);
  border-radius: var(--radius-tag);
  background-color: var(--bg-alt);
  color: var(--text-muted);
  font-family: var(--font-mono);
}
</style>
