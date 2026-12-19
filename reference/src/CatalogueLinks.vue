<script setup lang="ts">
import type { CatalogueGroup } from "./entry.ts";
import Icon from "../parts/Icon.vue";

defineProps<{
  groups: readonly CatalogueGroup[];
  currentId: string | undefined;
}>();
</script>

<template>
  <div class="groups">
    <section v-for="group in groups" :key="group.title" class="group">
      <h2 class="label type-label-medium">{{ group.title }}</h2>
      <ul class="links">
        <li v-for="entry in group.entries" :key="entry.id">
          <a
            class="link rp-control type-label-large"
            :href="`#${entry.id}`"
            :aria-current="entry.id === currentId ? 'page' : undefined"
          >
            <Icon v-if="entry.id === currentId" name="current" size="inline" />
            {{ entry.name }}
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.groups {
  display: grid;
  gap: var(--space-16);
}

.group {
  display: grid;
  gap: var(--space-4);
}

.label {
  margin: 0;
  padding-inline: var(--gutter-list-header);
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
  gap: var(--space-8);
  min-block-size: var(--target);
  padding-inline: var(--gutter-list-header);
  border-radius: var(--radius-brand);
  color: var(--text);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.link:hover {
  background: var(--surface-2);
}

.link:active {
  background: var(--surface-3);
}

.link[aria-current="page"] {
  background: var(--accent-soft);
  color: var(--accent-text);
}
</style>
