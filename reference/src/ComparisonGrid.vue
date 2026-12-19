<script setup lang="ts">
import { computed, ref, type Component } from "vue";
import type { ComparisonSize, SampleProps } from "./entry.ts";
import { overflows, useFallbackLayout } from "./fallback.ts";

const props = defineProps<{
  size: ComparisonSize;
  sample: Component<SampleProps>;
  fullTableOnly: boolean;
}>();

const box = ref<HTMLElement | null>(null);
const table = ref<HTMLElement | null>(null);
const stacked = ref<HTMLElement | null>(null);

type GridLayout = "table" | "pairs" | "single";

function shownLayoutOverflows(): boolean {
  const shown = fitted.value === "table" ? table.value : stacked.value;
  return shown ? overflows(shown) : false;
}

const fitted = useFallbackLayout<GridLayout>(
  ["table", "pairs", "single"],
  box,
  shownLayoutOverflows,
  () => [props.size, props.fullTableOnly],
);
const layout = computed(() => (props.fullTableOnly ? "table" : fitted.value));
const columns = computed(() => `max-content repeat(${props.size.states.length}, 1fr)`);
</script>

<template>
  <section ref="box" class="size">
    <h3 class="title type-title-large">{{ size.title }}</h3>
    <div v-if="layout === 'table'" ref="table" class="table-box" data-must-fit>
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
              <div class="sample" inert>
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
            <div class="sample" inert>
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
}

.table-box {
  min-inline-size: 0;
}

.table {
  display: grid;
  min-inline-size: max-content;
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
  display: flex;
  justify-content: center;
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
  grid-template-columns: repeat(2, 1fr);
}

.state-sample {
  display: grid;
  gap: var(--space-8);
  justify-items: center;
}
</style>
