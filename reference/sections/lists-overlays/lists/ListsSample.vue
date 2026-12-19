<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { named, hasFlag, interactionFlags, stateNamed } from "../../../parts/states.ts";
import ListAddRow from "./ListAddRow.vue";
import ListGroup from "./ListGroup.vue";
import ListRow from "./ListRow.vue";
import { listTables, sampleRows } from "./rows.ts";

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
const addRowDensities: Readonly<Record<string, Density>> = { Touch: "touch", Dense: "dense" };

const sample = computed(() => {
  if (props.size === listTables.addRow.title) return { kind: "add", density: named(addRowDensities, props.variant) } as const;
  if (props.size === listTables.group.title) return { kind: "group", density: "touch", group: named(groupKinds, props.variant) } as const;
  const density: Density = props.size === listTables.denseRows.title ? "dense" : "touch";
  return { kind: "row", density, row: named(rowKinds, props.variant) } as const;
});
</script>

<template>
  <div class="list-sample" :data-density="sample.density">
    <ListAddRow v-if="sample.kind === 'add'" verb="Add a source" :flags="interactionFlags(frozen)" />
    <ListGroup v-else-if="sample.kind === 'group'" :label="sample.group.label" :danger="sample.group.danger">
      <li v-for="row in sampleRows" :key="row.name" class="rp-reveal"><ListRow :row="row" /></li>
    </ListGroup>
    <ListRow
      v-else
      :row="sampleRows[0]"
      :flags="interactionFlags(frozen)"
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
</style>
