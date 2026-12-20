<script setup lang="ts">
defineProps<{ label: string; layout: "grid" | "inline" }>();
</script>

<template>
  <span class="stat" :class="layout">
    <span class="value cf-figures" :class="layout === 'grid' ? 'type-title-large' : 'type-label-large'"><slot /></span>
    <span class="label cf-muted type-label-medium">{{ label }}</span>
  </span>
</template>

<style scoped>
.stat.grid {
  display: inline-grid;
  gap: var(--space-2);
}

.grid .label {
  order: -1;
}

.stat.inline {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-6);
}
</style>
