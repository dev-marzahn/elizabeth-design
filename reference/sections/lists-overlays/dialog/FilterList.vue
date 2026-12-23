<script setup lang="ts">
import Choice from "../../../parts/Choice.vue";
import ListGroup from "../lists/ListGroup.vue";
import { filterGroups } from "./filters.ts";

const chosen = defineModel<ReadonlySet<string>>({ required: true });

function choose(filter: string, checked: boolean): void {
  const next = new Set(chosen.value);
  if (checked) next.add(filter);
  else next.delete(filter);
  chosen.value = next;
}
</script>

<template>
  <div class="filter-list">
    <ListGroup v-for="group in filterGroups" :key="group.label" :label="group.label">
      <li v-for="filter in group.filters" :key="filter">
        <Choice kind="checkbox" :label="filter" :value="chosen.has(filter) ? 'on' : 'off'" @change="choose(filter, $event)" />
      </li>
    </ListGroup>
  </div>
</template>

<style scoped>
.filter-list {
  display: grid;
  gap: var(--space-8);
  margin-inline: calc(var(--space-12) * -1);
}
</style>
