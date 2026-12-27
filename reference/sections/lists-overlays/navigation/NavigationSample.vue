<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { named, hasFlag, interactionFlags, stateNamed } from "../../../parts/states.ts";
import Destination, { type DestinationKind } from "./Destination.vue";
import { destinations, navigationTables } from "./destinations.ts";
import TopBar from "./TopBar.vue";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const frozen = computed(() => stateNamed(props.state));
const topBars: Readonly<Record<string, { title: string; trail: string | null }>> = {
  Title: { title: "Margaret", trail: null },
  Breadcrumb: { title: "Margaret", trail: "Library" },
};
const kinds: Readonly<Record<string, DestinationKind>> = { "Rail, expanded": "rail", "Rail, collapsed": "collapsed-rail", NavigationBar: "bar" };
const topBar = computed(() => (props.size === navigationTables.topBar.title ? named(topBars, props.variant) : null));
const kind = computed(() => (topBar.value ? null : named(kinds, props.variant)));
const sample = destinations[1];
</script>

<template>
  <div v-if="topBar" class="top-bar-sample" data-density="dense">
    <TopBar :title="topBar.title" :trail="topBar.trail" />
  </div>
  <div v-else-if="kind" class="destination-sample" :class="`${kind}-sample`" :data-density="kind === 'bar' ? 'touch' : 'dense'">
    <Destination :icon="sample.icon" :label="sample.label" :kind="kind" :current="hasFlag(frozen, 'is-current')" :flags="interactionFlags(frozen)" />
  </div>
</template>

<style scoped>
.top-bar-sample {
  inline-size: var(--lo-stage-top-bar-inline);
  text-align: start;
  text-wrap: var(--line-wrap);
}

.destination-sample {
  padding: var(--space-8);
  background: var(--bg-alt);
}

.bar-sample {
  background: var(--surface);
}
</style>
