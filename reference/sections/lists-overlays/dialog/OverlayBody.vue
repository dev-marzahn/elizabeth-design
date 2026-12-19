<script setup lang="ts">
defineProps<{ titleId: string; title: string; text: string }>();
</script>

<template>
  <div class="overlay-body">
    <h4 :id="titleId" class="title type-title-large">{{ title }}</h4>
    <div>
      <p class="text type-body-medium">{{ text }}</p>
      <slot name="more" />
    </div>
    <slot />
    <div v-if="$slots.actions" class="actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.overlay-body {
  display: grid;
  gap: var(--space-12);
  padding: var(--space-20);
}

.title {
  margin: 0;
  color: var(--text);
}

.text {
  margin: 0;
  color: var(--text-muted);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-8);
  padding-block-start: var(--space-8);
}
</style>
