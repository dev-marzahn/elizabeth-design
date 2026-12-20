<script setup lang="ts">
import { shallowRef } from "vue";
import Button from "../../../parts/Button.vue";
import { useCycle } from "../parts/cycle.ts";
import LiveNumber from "./LiveNumber.vue";
import MissingValue from "./MissingValue.vue";
import StatBlock from "./StatBlock.vue";

const firstCount = 1284;
const films = shallowRef(firstCount);
const { current: batch, advance: nextBatch, restart: restartBatches } = useCycle([13, 45, 8]);

function addFilms(): void {
  films.value += batch.value;
  nextBatch();
}

function startOver(): void {
  films.value = firstCount;
  restartBatches();
}

defineExpose({ replay: startOver });
</script>

<template>
  <div class="stats-live">
    <div class="stat-grid">
      <StatBlock label="Films" layout="grid"><LiveNumber :value="films" /></StatBlock>
      <StatBlock label="Shows" layout="grid"><MissingValue /></StatBlock>
      <StatBlock label="Errors" layout="grid">0</StatBlock>
    </div>
    <StatBlock label="films on this server" layout="inline"><LiveNumber :value="films" /></StatBlock>
    <Button tone="text" icon="plus" @press="addFilms">Add films</Button>
  </div>
</template>

<style scoped>
.stats-live {
  display: grid;
  gap: var(--space-16);
  justify-items: start;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, max-content);
  gap: var(--space-24);
}
</style>
