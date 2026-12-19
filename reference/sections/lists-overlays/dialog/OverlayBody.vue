<script setup lang="ts">
import IconButton from "../../../parts/IconButton.vue";

withDefaults(defineProps<{ titleId: string; title: string; text?: string | null; handle?: boolean; closable?: boolean }>(), {
  text: null,
  handle: false,
  closable: false,
});
defineEmits<{ close: [] }>();
</script>

<template>
  <div class="overlay-body" :class="{ handled: handle }">
    <span v-if="handle" class="handle" aria-hidden="true" />
    <div class="header">
      <h4 :id="titleId" class="title type-headline-small">{{ title }}</h4>
      <IconButton v-if="closable" class="close" icon="close" label="Close" @click="$emit('close')" />
    </div>
    <div v-if="text || $slots.more">
      <p v-if="text" class="text type-body-medium">{{ text }}</p>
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
  padding: var(--space-24);
}

.overlay-body.handled {
  padding-block-start: var(--space-16);
}

.handle {
  justify-self: center;
  inline-size: var(--space-32);
  block-size: var(--space-4);
  margin-block-end: var(--space-8);
  border-radius: var(--radius-pill);
  background: var(--text-subtle);
}

.header {
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.title {
  flex: 1;
  margin: 0;
  color: var(--text);
}

.close {
  margin-block: calc(var(--space-8) * -1);
  margin-inline-end: calc(var(--space-8) * -1);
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
