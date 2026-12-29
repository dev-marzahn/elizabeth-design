<script setup lang="ts">
import { computed, ref, type Component } from "vue";
import type { ComparisonSize, SampleProps } from "./entry.ts";
import { overflows, sampleDoesNotFit, useFallbackLayout } from "./fallback.ts";

const props = defineProps<{
  size: ComparisonSize;
  sample: Component<SampleProps>;
}>();

const box = ref<HTMLElement | null>(null);
const table = ref<HTMLElement | null>(null);
const stacked = ref<HTMLElement | null>(null);

type GridLayout = "table" | "pairs" | "single";

function shownCellsDoNotFit(): boolean {
  const shown = layout.value === "table" ? table.value : stacked.value;
  if (!shown) return false;
  return (
    [...shown.querySelectorAll(".state")].some(overflows) ||
    [...shown.querySelectorAll(".sample")].some((sample) => sampleDoesNotFit(sample, cellOf(sample), shown))
  );
}

function cellOf(sample: Element): Element {
  const cell = sample.parentElement;
  if (!cell) throw new Error("A frozen sample is always drawn inside its cell");
  return cell;
}

const layout = useFallbackLayout<GridLayout>(
  props.size.states.length === 1 ? ["table", "single"] : ["table", "pairs", "single"],
  box,
  shownCellsDoNotFit,
  () => props.size,
);
const columns = computed(() => `max-content repeat(${props.size.states.length}, minmax(0, 1fr))`);
</script>

<template>
  <section ref="box" class="size">
    <h3 class="title type-title-large">{{ size.title }}</h3>
    <div v-if="layout === 'table'" ref="table" class="table-box">
      <table class="table" :style="{ gridTemplateColumns: columns }" role="table">
        <thead>
          <tr>
            <td />
            <th
              v-for="state in size.states"
              :key="state"
              scope="col"
              class="state type-label-medium"
            >
              {{ state }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="variant in size.variants" :key="variant">
            <th scope="row" class="variant type-label-large">{{ variant }}</th>
            <td v-for="state in size.states" :key="state" class="cell">
              <div class="sample" :data-variant="variant" :class="{ 'own-width': size.width === 'own' }" inert>
                <component :is="sample" :size="size.title" :variant="variant" :state="state" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else ref="stacked" class="stacked">
      <section v-for="variant in size.variants" :key="variant" class="variant-block">
        <h4 class="variant type-label-large">{{ variant }}</h4>
        <ul class="states" :class="layout">
          <li v-for="state in size.states" :key="state" class="state-sample" :aria-label="`${variant}, ${state}`">
            <span class="state type-label-medium" aria-hidden="true">{{ state }}</span>
            <div class="sample" :data-variant="variant" :class="{ 'own-width': size.width === 'own' }" inert>
              <component :is="sample" :size="size.title" :variant="variant" :state="state" />
            </div>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>

<style scoped>
.size {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-16);
  min-inline-size: 0;
}

.title {
  margin: 0;
  overflow-wrap: anywhere;
}

.table-box {
  min-inline-size: 0;
}

.table {
  display: grid;
  column-gap: var(--space-12);
}

thead, tbody, tr {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: center;
}

th, td {
  padding: 0;
  text-align: center;
}

.state {
  color: var(--text-muted);
}

.variant {
  margin: 0;
  color: var(--text);
  text-align: start;
  overflow-wrap: anywhere;
}

thead .state {
  padding-block-end: var(--space-8);
}

tbody tr {
  padding-block: var(--space-12);
  border-block-start: var(--hairline) solid var(--border);
}

.sample :deep(*),
.sample :deep(*::before),
.sample :deep(*::after) {
  transition: none !important;
  animation: none !important;
}

.sample {
  --last-layout-wrap: nowrap;
  display: flex;
  justify-content: safe center;
  min-inline-size: 0;
}

.sample :deep(:where(.rp-reach)::after) {
  inset: 0;
}

.table .sample {
  --line-wrap: nowrap;
}

.stacked .sample {
  --line-wrap: wrap;
}

.single .sample {
  --last-layout-wrap: wrap;
}

.own-width > :deep(*) {
  flex: 1 1 auto;
  min-inline-size: calc(var(--space-32) * 5);
}

.stacked {
  display: grid;
  gap: var(--space-16);
  min-inline-size: 0;
}

.variant-block {
  display: grid;
  gap: var(--space-8);
  padding-block-start: var(--space-12);
  border-block-start: var(--hairline) solid var(--border);
}

.states {
  display: grid;
  gap: var(--space-16);
  margin: 0;
  padding: 0;
  list-style: none;
}

.states.pairs {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.state-sample {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: var(--space-8);
  text-align: center;
}
</style>
