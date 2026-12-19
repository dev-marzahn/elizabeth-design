<script setup lang="ts">
import { useId } from "vue";

withDefaults(defineProps<{ label: string; danger?: boolean }>(), { danger: false });
const labelId = useId();
</script>

<template>
  <section class="list-group" :aria-labelledby="labelId">
    <h3 :id="labelId" class="label type-label-medium" :class="{ danger }">{{ label }}</h3>
    <TransitionGroup tag="ul" name="lo-collapse" class="rows">
      <slot />
    </TransitionGroup>
  </section>
</template>

<style scoped>
.list-group {
  display: grid;
  gap: var(--space-4);
}

.label {
  margin: 0;
  padding-inline: var(--gutter-list-header);
  color: var(--text-muted);
}

.danger {
  color: var(--danger-text);
}

.rows {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
