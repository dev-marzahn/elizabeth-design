<script setup lang="ts">
import { onMounted, ref } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import Icon from "../parts/Icon.vue";
import { moveFrom, restartTransition } from "../parts/motion.ts";
import type { WorkbenchItem } from "./items.ts";
import { injectNameHandOff } from "./nameHandOff.ts";

defineProps<{ item: WorkbenchItem | null; withBack: boolean }>();
defineEmits<{ back: [] }>();
const takeNameFrom = injectNameHandOff();
const name = ref<HTMLElement | null>(null);
const body = ref<HTMLElement | null>(null);

function raise(content: HTMLElement): void {
  restartTransition(
    content,
    () => content.classList.add("lowered"),
    () => content.classList.remove("lowered"),
  );
}

onMounted(() => {
  const nameFrom = takeNameFrom();
  if (!nameFrom) return;
  if (name.value) moveFrom(name.value, nameFrom);
  if (body.value) raise(body.value);
});
</script>

<template>
  <div class="detail">
    <button v-if="withBack" type="button" class="lo-control shared-fills back type-label-large" @click="$emit('back')">
      <Icon name="back" />
      Sources
    </button>
    <template v-if="item">
      <header class="header">
        <span class="tile type-title-large" aria-hidden="true">{{ item.name.charAt(0) }}</span>
        <div class="identity">
          <h4 ref="name" class="name type-headline-small">{{ item.name }}</h4>
          <p class="meta type-body-medium">{{ item.meta }}</p>
        </div>
        <div class="actions">
          <ActionButton tone="secondary">Edit</ActionButton>
        </div>
      </header>
      <p ref="body" class="body type-body-large">{{ item.body }}</p>
    </template>
    <div v-else class="overview">
      <Icon name="folder" />
      <p class="type-title-medium">Pick a source</p>
      <p class="hint type-body-medium">Its details open here.</p>
    </div>
  </div>
</template>

<style scoped>
.detail {
  display: grid;
  align-content: start;
  gap: var(--space-16);
  padding: var(--gutter-detail);
}

.back {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: var(--space-8);
  min-block-size: var(--target);
  padding-inline: var(--space-8) var(--space-12);
  border: none;
  border-radius: var(--radius-brand);
  background: transparent;
  color: var(--text-muted);
}

.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-16);
}

.tile {
  display: grid;
  flex: none;
  place-items: center;
  inline-size: var(--image-tile);
  block-size: var(--image-tile);
  border-radius: var(--radius-brand-lg);
  background: var(--surface-3);
  color: var(--text);
}

.identity {
  flex: 1;
  min-inline-size: 0;
}

.name {
  margin: 0;
  font-family: var(--font-display);
  transition: translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.meta,
.hint {
  margin: 0;
  color: var(--text-muted);
}

.body {
  margin: 0;
  font-family: var(--font-display);
  transition: translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.body.lowered {
  translate: 0 var(--space-16);
}

.overview {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
  padding-block: var(--space-32);
  color: var(--text-muted);
  text-align: center;
}

.overview p {
  margin: 0;
}

.overview .type-title-medium {
  color: var(--text);
}
</style>
