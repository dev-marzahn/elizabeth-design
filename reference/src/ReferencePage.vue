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
import { useViewport } from "./viewport.ts";

const props = defineProps<{ groups: readonly CatalogueGroup[] }>();

const root = document.documentElement;
const topBar = ref<HTMLElement | null>(null);
const { accent, mode } = useTheme(root);
const current = useCurrentEntry(placedEntries(props.groups));
const currentId = computed(() => current.value?.entry.id);

const { layout, density } = useViewport();
useDensity(root, () => density.value);

const switchArrangement = useFallbackLayout(
  ["beside", "fill"],
  topBar,
  () => layout.value === "narrow" || (topBar.value !== null && overflows(topBar.value)),
  layout,
);
</script>

<template>
  <div class="page" :class="layout">
    <header ref="topBar" class="top-bar" :class="{ stacked: switchArrangement === 'fill' }">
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

.top-bar:not(.stacked) > * {
  flex-shrink: 0;
}

.top-bar.stacked {
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-12);
}

.narrow .top-bar {
  padding-inline: var(--gutter-touch);
}

.stacked .switches {
  flex-wrap: wrap;
  gap: var(--space-12);
}

.stacked .switches > * {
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
