<script setup lang="ts">
import IconButton from "../../../parts/IconButton.vue";
import ScrollRegion from "./ScrollRegion.vue";

withDefaults(
  defineProps<{
    titleId: string;
    title: string;
    text?: string | null;
    handle?: boolean;
    closable?: boolean;
    frozenAt?: number | undefined;
  }>(),
  { text: null, handle: false, closable: false, frozenAt: undefined },
);
defineEmits<{ close: [] }>();
</script>

<template>
  <div class="overlay-body">
    <div class="top" :class="{ handled: handle }">
      <span v-if="handle" class="handle" aria-hidden="true" />
      <div class="header">
        <h4 :id="titleId" class="title type-headline-small">{{ title }}</h4>
        <IconButton v-if="closable" class="close" icon="close" label="Close" @click="$emit('close')" />
      </div>
      <slot name="toolbar" />
    </div>
    <ScrollRegion :above-footer="Boolean($slots.actions)" :frozen-at="frozenAt">
      <div class="content" :class="{ last: !$slots.actions }">
        <div v-if="text || $slots.more">
          <p v-if="text" class="text type-body-medium">{{ text }}</p>
          <slot name="more" />
        </div>
        <slot />
      </div>
    </ScrollRegion>
    <div v-if="$slots.actions" class="actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.overlay-body {
  display: flex;
  flex-direction: column;
  min-block-size: 0;
  isolation: isolate;
}

.top,
.actions {
  position: relative;
  z-index: 1;
  flex: none;
  padding-inline: var(--space-24);
}

.top {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-12);
  padding-block-start: var(--space-24);
}

.top.handled {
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

.content {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-12);
  padding: var(--space-12) var(--space-24);
}

.content.last {
  padding-block-end: var(--space-24);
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
  padding-block: var(--space-8) var(--space-24);
}
</style>
