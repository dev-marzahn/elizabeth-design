<script setup lang="ts">
import { computed } from "vue";
import { named, oneOf, pressableStates, sampleProps } from "../../../parts/states.ts";
import NoteBox from "../tag-note/NoteBox.vue";
import EmptyState from "./EmptyState.vue";
import FilmRows from "./FilmRows.vue";

const props = defineProps(sampleProps);

const placeholders = ["Skeleton", "ListSkeleton"] as const;
const emptyKinds = { Empty: "empty", Filtered: "filtered", Failed: "failed" } as const;

const interaction = computed(() => oneOf(pressableStates, props.state));
const placeholder = computed(() => oneOf(placeholders, props.variant));
</script>

<template>
  <EmptyState v-if="size === 'EmptyState'" :kind="named(emptyKinds, variant)" :state="interaction" />
  <div v-else-if="size === 'Partial content'" class="partial">
    <NoteBox tone="warning">Offline, showing saved films.</NoteBox>
    <FilmRows />
  </div>
  <div v-else-if="placeholder === 'Skeleton'" class="block" aria-hidden="true">
    <span class="cf-bone type-title-large">Harbour Lights</span>
    <span class="cf-bone type-body-medium">2019 · 1 h 52 min · 4K</span>
  </div>
  <FilmRows v-else bones />
</template>

<style scoped>
.block {
  display: grid;
  justify-items: start;
  gap: var(--space-4);
}

.partial {
  display: grid;
  gap: var(--space-8);
}
</style>
