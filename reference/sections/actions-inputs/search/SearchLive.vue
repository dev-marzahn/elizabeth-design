<script setup lang="ts">
import { computed, ref } from "vue";
import { searchShortcut } from "../parts/searchShortcut.ts";
import { projects } from "./scope.ts";
import SearchInput from "../../../parts/SearchInput.vue";

const names = ["Launch plan", "Quarterly report", "Studio site"];
const query = ref("");
const found = computed(() => names.filter((name) => name.toLowerCase().includes(query.value.trim().toLowerCase())));
const scope = { ...projects, count: names.length };
</script>

<template>
  <div class="ai-live-search">
    <SearchInput v-model="query" :scope="scope" :shortcut="searchShortcut" />
    <p class="outcome type-body-medium" role="status">{{ query ? `${found.length} of ${names.length} match` : "Showing every project" }}</p>
  </div>
</template>

<style scoped>
.ai-live-search {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-8);
}

.outcome {
  inline-size: var(--ai-stage-search-inline);
  max-inline-size: 100%;
  margin: 0;
  color: var(--text-muted);
}
</style>
