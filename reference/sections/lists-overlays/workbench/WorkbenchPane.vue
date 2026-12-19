<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import ListRow from "../lists/ListRow.vue";
import ChoiceToggle from "../parts/ChoiceToggle.vue";
import Icon from "../parts/Icon.vue";
import { inScope, type WorkbenchItem, type WorkbenchScope, workbenchScopes } from "./items.ts";

const props = defineProps<{ items: readonly WorkbenchItem[]; selectedId: number | null }>();
const emit = defineEmits<{ select: [id: number, nameFrom: DOMRect] }>();
const query = ref("");
const scope = ref<WorkbenchScope>("all");
const scroller = ref<HTMLElement | null>(null);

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
</script>

<template>
  <div class="pane">
    <label class="search lo-control">
      <Icon name="search" small />
      <input v-model="query" type="search" class="type-body-medium" :placeholder="`Search ${items.length} sources`" aria-label="Search sources" />
    </label>
    <ChoiceToggle v-model="scope" label="Scope" :options="workbenchScopes" />
    <div ref="scroller" class="scroller">
      <ul class="rows">
        <li v-for="item in shown" :key="item.id" :data-item="item.id">
          <ListRow :row="item" :selected="item.id === selectedId" @select="emit('select', item.id, $event)" />
        </li>
      </ul>
      <p v-if="!shown.length" class="none type-body-medium">No sources match.</p>
    </div>
    <p class="hint type-label-small">{{ shown.length }} of {{ items.length }} sources · pick one to open it</p>
  </div>
</template>

<style scoped>
.pane {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  gap: var(--space-8);
  min-block-size: 0;
  padding: var(--space-8);
  background: var(--pane);
}

.search {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border: var(--hairline) solid var(--border-strong);
  border-radius: var(--radius-brand);
  background: var(--surface);
  color: var(--text-muted);
  cursor: text;
}

.search:focus-within::before {
  opacity: 1;
  transition: none;
}

input {
  flex: 1;
  min-inline-size: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
}

input::placeholder {
  color: var(--text-muted);
}

.scroller {
  position: relative;
  overflow-y: auto;
  min-block-size: 0;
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
