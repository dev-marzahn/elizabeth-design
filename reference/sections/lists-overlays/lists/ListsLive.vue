<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import AddButton from "../../../parts/AddButton.vue";
import { motionReduced } from "../../../parts/motion.ts";
import type { Scope } from "../../../parts/search.ts";
import SearchInput from "../../../parts/SearchInput.vue";
import { useLiveHighlight } from "./highlight.ts";
import ListGroup from "../parts/ListGroup.vue";
import ListRow, { type RowContent } from "../parts/ListRow.vue";

interface LiveRow extends RowContent {
  readonly id: number;
  readonly group: "today" | "failing";
}

const startingRows: readonly LiveRow[] = [
  { id: 1, group: "today", name: "Margaret", excerpt: "Sent the second draft", status: "Ready", time: "09:41" },
  { id: 2, group: "today", name: "Ines", excerpt: "Asked about the cover", time: "08:15" },
  { id: 3, group: "failing", name: "Harriet", excerpt: "Could not sync" },
];
const firstNewId = startingRows.length + 1;

const rows = ref<LiveRow[]>([...startingRows]);
const query = ref("");
const scroller = ref<HTMLElement | null>(null);
const selected = ref<number | null>(1);
const searching = computed(() => query.value.trim() !== "");
const sources = computed<Scope>(() => ({ count: rows.value.length, one: "source", other: "sources" }));
const groups = computed(() => {
  const needle = query.value.trim().toLowerCase();
  const matching = rows.value.filter((row) => row.name.toLowerCase().includes(needle));
  return [
    { key: "today", label: "Today", danger: false },
    { key: "failing", label: "Failing", danger: true },
  ]
    .map((group) => ({ ...group, rows: matching.filter((row) => row.group === group.key) }))
    .filter((group) => group.rows.length > 0);
});
const { flash, settled, highlightOf } = useLiveHighlight<number>();
let nextId = firstNewId;
let drafts = 2;

async function add(): Promise<void> {
  const id = nextId;
  nextId += 1;
  rows.value.splice(0, 0, { id, group: "today", name: `Source ${id}`, excerpt: "Added just now", time: "Now" });
  await nextTick();
  scroller.value?.querySelector(`[data-row="${id}"]`)?.scrollIntoView({ block: "nearest", behavior: motionReduced() ? "auto" : "smooth" });
}

function remove(id: number): void {
  rows.value = rows.value.filter((row) => row.id !== id);
  if (selected.value === id) selected.value = null;
}

async function replay(): Promise<void> {
  drafts += 1;
  rows.value = startingRows.map((row) => (row.id === 1 ? { ...row, excerpt: `Sent draft ${drafts}` } : row));
  query.value = "";
  selected.value = 1;
  nextId = firstNewId;
  scroller.value?.scrollTo({ top: 0 });
  await nextTick();
  flash(1);
}

defineExpose({ replay });
</script>

<template>
  <div class="live-list">
    <SearchInput v-model="query" :scope="sources" />
    <div ref="scroller" class="scroller">
      <TransitionGroup name="rp-reveal">
        <div v-for="group in groups" :key="group.key" class="rp-reveal">
          <ListGroup :label="group.label" :danger="group.danger">
            <li v-for="row in group.rows" :key="row.id" class="rp-reveal" :data-row="row.id">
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
      <Transition name="rp-fade-default">
        <AddButton v-if="!searching" size="m" @press="add">Add a source</AddButton>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.live-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-8);
  inline-size: var(--list-pane);
  max-inline-size: 100%;
  padding: var(--space-8);
  border-radius: var(--radius-brand-lg);
  background: var(--pane);
}

.scroller {
  display: grid;
  align-content: start;
  gap: var(--space-12);
  block-size: var(--lo-stage-list-block);
  overflow: hidden auto;
  scrollbar-color: var(--border-strong) transparent;
  scrollbar-width: thin;
}
</style>
