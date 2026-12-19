<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { byVariant, hasFlag, interactionFlags } from "../parts/states.ts";
import Destination, { type DestinationKind } from "./Destination.vue";
import { destinations, navigationTables } from "./destinations.ts";
import TopBar from "./TopBar.vue";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const topBars: Readonly<Record<string, { title: string; trail: string | null }>> = {
  Title: { title: "Margaret", trail: null },
  Breadcrumb: { title: "Margaret", trail: "Library" },
};
const kinds: Readonly<Record<string, DestinationKind>> = { "Rail, labelled": "rail", "Rail, icon": "icon", NavigationBar: "bar" };
const topBar = computed(() => (props.size === navigationTables.topBar.title ? byVariant(topBars, props.variant) : null));
const kind = computed(() => (topBar.value ? null : byVariant(kinds, props.variant)));
const sample = destinations[1];
</script>

<template>
  <div v-if="topBar" class="top-bar-sample" data-density="dense">
    <TopBar :title="topBar.title" :trail="topBar.trail" />
  </div>
  <div v-else-if="kind" class="destination-sample" :class="`${kind}-sample`" :data-density="kind === 'bar' ? 'touch' : 'dense'">
    <Destination :icon="sample.icon" :label="sample.label" :kind="kind" :current="hasFlag(state, 'is-current')" :flags="interactionFlags(state)" />
  </div>
</template>

<style scoped>
.top-bar-sample {
  inline-size: var(--lo-stage-top-bar-inline);
  text-align: start;
}

.destination-sample {
  padding: var(--space-8);
  background: var(--bg-alt);
}

.bar-sample {
  background: var(--surface);
}
</style>
