<script setup lang="ts">
import { computed, ref } from "vue";
import CatalogueDrawer from "./CatalogueDrawer.vue";
import CatalogueLinks from "./CatalogueLinks.vue";
import { placedEntries } from "./catalogue.ts";
import type { CatalogueGroup } from "./entry.ts";
import EntryFrame from "./EntryFrame.vue";
import { overflows, useFallbackLayout } from "./fallback.ts";
import { useCurrentEntry } from "./navigation.ts";
import Segmented from "../parts/Segmented.vue";
import { accentLabels, accents, modeLabels, modes, useDensity, useTheme } from "./theme.ts";

const props = defineProps<{ groups: readonly CatalogueGroup[] }>();

const root = document.documentElement;
const page = ref<HTMLElement | null>(null);
const { accent, mode } = useTheme(root);
const current = useCurrentEntry(placedEntries(props.groups));
const currentId = computed(() => current.value?.entry.id);

const layout = useFallbackLayout(
  ["wide", "narrow"],
  page,
  () => [...(page.value?.querySelectorAll("[data-must-fit]") ?? [])].some(overflows),
  currentId,
);
useDensity(root, () => (layout.value === "wide" ? "dense" : "touch"));
const switchArrangement = computed(() => (layout.value === "wide" ? "beside" : "fill"));
</script>

<template>
  <div ref="page" class="page" :class="layout">
    <header class="top-bar" :data-must-fit="layout === 'wide' ? '' : undefined">
      <div class="title-row">
        <h1 class="title type-title-large">Elizabeth Design</h1>
        <CatalogueDrawer v-if="layout === 'narrow'" :groups="groups" :current-id="currentId" />
      </div>
      <div class="switches">
        <Segmented v-model="accent" caption="Accent" :options="accents" :labels="accentLabels" :arrangement="switchArrangement" />
        <Segmented v-model="mode" caption="Mode" :options="modes" :labels="modeLabels" :arrangement="switchArrangement" />
      </div>
    </header>
    <div class="body">
      <div v-if="layout === 'wide'" class="rail">
        <nav class="rail-links" aria-label="Components">
          <CatalogueLinks :groups="groups" :current-id="currentId" />
        </nav>
      </div>
      <main class="main">
        <EntryFrame
          v-if="current"
          :key="current.entry.id"
          :entry="current.entry"
          :group="current.group"
          :full-tables-only="layout === 'wide'"
        />
      </main>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  grid-template-rows: auto 1fr;
  grid-template-columns: minmax(0, 1fr);
  min-block-size: 100dvb;
  background: var(--bg);
  color: var(--text);
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-24);
  padding-block: var(--space-16);
  padding-inline: var(--space-32);
  border-block-end: var(--hairline) solid var(--border);
  background: var(--surface);
}

.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}

.title {
  margin: 0;
  overflow-wrap: anywhere;
}

.switches {
  display: flex;
  gap: var(--space-24);
}

.wide .top-bar > * {
  flex-shrink: 0;
}

.narrow .top-bar {
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-12);
  padding-inline: var(--gutter-touch);
}

.narrow .switches {
  flex-wrap: wrap;
  gap: var(--space-12);
}

.narrow .switches > * {
  flex: 1 1 auto;
  min-inline-size: 0;
  max-inline-size: 100%;
}

.body {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
}

.narrow .body {
  grid-template-columns: minmax(0, 1fr);
}

.rail {
  inline-size: calc(var(--space-32) * 8);
  border-inline-end: var(--hairline) solid var(--border);
  background: var(--bg-alt);
}

.rail-links {
  position: sticky;
  inset-block-start: 0;
  max-block-size: 100dvb;
  overflow-y: auto;
  padding: var(--space-16);
}

.main {
  min-inline-size: 0;
  padding: var(--space-32);
}

.narrow .main {
  padding-block: var(--space-24);
  padding-inline: var(--gutter-touch);
}
</style>
