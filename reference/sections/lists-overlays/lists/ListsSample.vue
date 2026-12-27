<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import AddButton from "../../../parts/AddButton.vue";
import { controlState, hasFlag, named, stateNamed } from "../../../parts/states.ts";
import ListGroup from "../parts/ListGroup.vue";
import ListRow from "../parts/ListRow.vue";
import { addRowModes, listTables, sampleRows } from "./rows.ts";

type Density = "touch" | "dense";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const frozen = computed(() => stateNamed(props.state));
const rowKinds: Readonly<Record<string, { removable: boolean }>> = {
  "Row with time": { removable: false },
  "Row with action": { removable: true },
};
const groupKinds: Readonly<Record<string, { label: string; danger: boolean }>> = {
  Labelled: { label: "Today", danger: false },
  Danger: { label: "Failing", danger: true },
};

const sample = computed(() => {
  if (props.size === listTables.addRow.title) return { kind: "add", density: "dense", ...named(addRowModes, props.variant) } as const;
  if (props.size === listTables.group.title) return { kind: "group", density: "touch", group: named(groupKinds, props.variant) } as const;
  const density: Density = props.size === listTables.denseRows.title ? "dense" : "touch";
  return { kind: "row", density, row: named(rowKinds, props.variant) } as const;
});
</script>

<template>
  <div class="list-sample" :data-density="sample.density">
    <div v-if="sample.kind === 'add'" class="add-list">
      <p class="query type-label-medium">{{ sample.searching ? "Searching “Mar”" : "All sources" }}</p>
      <ListGroup label="Today">
        <li class="rp-reveal"><ListRow :row="sampleRows[0]" /></li>
      </ListGroup>
      <AddButton v-if="!sample.searching" size="m">Add a source</AddButton>
    </div>
    <ListGroup v-else-if="sample.kind === 'group'" :label="sample.group.label" :danger="sample.group.danger">
      <li v-for="row in sampleRows" :key="row.name" class="rp-reveal"><ListRow :row="row" /></li>
    </ListGroup>
    <ListRow
      v-else
      :row="sampleRows[0]"
      v-bind="controlState(frozen)"
      :selected="hasFlag(frozen, 'is-selected')"
      :highlight="hasFlag(frozen, 'is-live') ? 'on' : null"
      :removable="sample.row.removable"
    />
  </div>
</template>

<style scoped>
.list-sample {
  inline-size: var(--list-pane);
  padding: var(--space-4);
  background: var(--pane);
  text-align: start;
}

.add-list {
  display: grid;
  gap: var(--space-12);
}

.query {
  margin: 0;
  padding-inline: var(--gutter-list-header);
  color: var(--text-muted);
}
</style>
