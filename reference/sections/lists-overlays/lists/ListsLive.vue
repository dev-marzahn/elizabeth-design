<script setup lang="ts">
import { computed, ref } from "vue";
import { useLiveHighlight } from "./highlight.ts";
import ListAddRow from "./ListAddRow.vue";
import ListGroup from "./ListGroup.vue";
import ListRow, { type RowContent } from "./ListRow.vue";

interface LiveRow extends RowContent {
  readonly id: number;
  readonly group: "today" | "failing";
}

const rows = ref<LiveRow[]>([
  { id: 1, group: "today", name: "Margaret", excerpt: "Sent the second draft", status: "Ready", time: "09:41" },
  { id: 2, group: "today", name: "Ines", excerpt: "Asked about the cover", time: "08:15" },
  { id: 3, group: "failing", name: "Harriet", excerpt: "Could not sync" },
]);
const groups = computed(() =>
  [
    { key: "today", label: "Today", danger: false },
    { key: "failing", label: "Failing", danger: true },
  ]
    .map((group) => ({ ...group, rows: rows.value.filter((row) => row.group === group.key) }))
    .filter((group) => group.rows.length > 0),
);
const selected = ref<number | null>(1);
const { flash, settled, highlightOf } = useLiveHighlight<number>();
let nextId = 4;
let drafts = 2;

function add(): void {
  rows.value.splice(0, 0, { id: nextId, group: "today", name: `Source ${nextId}`, excerpt: "Added just now", time: "Now" });
  nextId += 1;
}

function remove(id: number): void {
  rows.value = rows.value.filter((row) => row.id !== id);
  if (selected.value === id) selected.value = null;
}

function replay(): void {
  const index = rows.value.findIndex((row) => row.name === "Margaret");
  const row = rows.value[index];
  if (!row) return;
  drafts += 1;
  rows.value.splice(index, 1, { ...row, excerpt: `Sent draft ${drafts}` });
  flash(row.id);
}

defineExpose({ replay });
</script>

<template>
  <div class="live-list">
    <TransitionGroup name="lo-collapse">
      <div v-for="group in groups" :key="group.key" class="lo-collapsible">
        <ListGroup :label="group.label" :danger="group.danger">
          <li v-for="row in group.rows" :key="row.id" class="lo-collapsible">
            <ListRow
              :row="row"
              :selected="selected === row.id"
              :highlight="highlightOf(row.id)"
              :removable="group.danger"
              @select="selected = row.id"
              @remove="remove(row.id)"
              @highlight-settled="settled(row.id)"
            />
          </li>
        </ListGroup>
      </div>
    </TransitionGroup>
    <ListAddRow verb="Add a source" @add="add" />
  </div>
</template>

<style scoped>
.live-list {
  display: grid;
  gap: var(--space-12);
  inline-size: var(--list-pane);
  max-inline-size: 100%;
  padding: var(--space-8);
  border-radius: var(--radius-brand-lg);
  background: var(--pane);
}
</style>
