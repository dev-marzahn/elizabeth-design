<script setup lang="ts">
import type { CatalogueGroup } from "./entry.ts";

defineProps<{
  groups: readonly CatalogueGroup[];
  currentId: string | undefined;
}>();
</script>

<template>
  <div class="groups">
    <section v-for="group in groups" :key="group.title" class="group">
      <h2 class="heading type-title-small">{{ group.title }}</h2>
      <ul class="links">
        <li v-for="entry in group.entries" :key="entry.id">
          <a
            class="link rp-control type-label-large"
            :href="`#${entry.id}`"
            :aria-current="entry.id === currentId ? 'page' : undefined"
          >
            <span class="rp-state-layer" />
            <span class="name">{{ entry.label }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.groups {
  display: grid;
  gap: var(--space-24);
}

.group {
  display: grid;
  gap: var(--space-4);
}

.heading {
  margin: 0;
  padding-inline: var(--space-16);
  color: var(--text-muted);
}

.links {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.link {
  display: flex;
  align-items: center;
  isolation: isolate;
  block-size: var(--target);
  padding-inline: var(--space-16);
  border-radius: var(--radius-pill);
  color: var(--text);
  text-decoration: none;
}

.link > .rp-state-layer {
  inset: 0;
}

.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link[aria-current="page"] {
  background: var(--accent-soft);
  color: var(--accent-text);
}
</style>
