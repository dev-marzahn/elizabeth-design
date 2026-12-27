<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import ListRow from "../parts/ListRow.vue";
import type { Scope } from "../../../parts/search.ts";
import SearchInput from "../../../parts/SearchInput.vue";
import Segmented from "../../../parts/Segmented.vue";
import { inScope, type WorkbenchItem, type WorkbenchScope, workbenchScopeLabels, workbenchScopes } from "./items.ts";

const props = defineProps<{ items: readonly WorkbenchItem[]; selectedId: number | null }>();
const emit = defineEmits<{ select: [id: number] }>();
const query = ref("");
const scope = ref<WorkbenchScope>("all");
const scroller = ref<HTMLElement | null>(null);

const sources = computed<Scope>(() => ({ count: props.items.length, one: "source", other: "sources" }));
const shown = computed(() => props.items.filter((item) => inScope(item, scope.value, query.value)));

function revealSelection(): void {
  const box = scroller.value;
  const row = box?.querySelector<HTMLElement>(`[data-item="${props.selectedId}"]`);
  if (!box || !row) return;
  const above = row.offsetTop - box.scrollTop;
  const below = row.offsetTop + row.offsetHeight - box.scrollTop - box.clientHeight;
  const shift = above < 0 ? above : Math.max(below, 0);
  if (shift !== 0) box.scrollBy({ top: shift });
}

watch(() => props.selectedId, () => nextTick(revealSelection));
onMounted(revealSelection);
</script>

<template>
  <div class="pane">
    <SearchInput v-model="query" :scope="sources" />
    <Segmented v-model="scope" caption="Scope" caption-hidden :options="workbenchScopes" :labels="workbenchScopeLabels" />
    <div ref="scroller" class="scroller">
      <ul class="rows">
        <li v-for="item in shown" :key="item.id" :data-item="item.id">
          <ListRow :row="item" :selected="item.id === selectedId" @select="emit('select', item.id)" />
        </li>
      </ul>
      <p v-if="!shown.length" class="none type-body-medium">Nothing matches “{{ query }}”.</p>
    </div>
    <p class="hint type-label-small">{{ shown.length }} of {{ items.length }} sources</p>
  </div>
</template>

<style scoped>
.pane {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  gap: var(--space-8);
  min-block-size: 0;
  padding: var(--space-8);
  background: var(--pane);
}

.scroller {
  position: relative;
  overflow-y: auto;
  min-block-size: 0;
  scrollbar-color: var(--border-strong) transparent;
  scrollbar-width: thin;
  padding: var(--space-4);
  scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
  .scroller {
    scroll-behavior: auto;
  }
}

.rows {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.none {
  margin: 0;
  padding: var(--space-12);
  color: var(--text-muted);
}

.hint {
  margin: 0;
  padding-inline: var(--gutter-list-header);
  color: var(--text-muted);
}
</style>
