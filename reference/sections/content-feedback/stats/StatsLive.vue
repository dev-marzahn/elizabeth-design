<script setup lang="ts">
import { useCycle } from "../parts/cycle.ts";
import LiveNumber from "./LiveNumber.vue";
import StatBlock from "./StatBlock.vue";

const { current: films, advance } = useCycle([1284, 1297, 1342, 1350]);

defineExpose({ replay: advance });
</script>

<template>
  <div class="stats-live">
    <div class="stat-grid">
      <StatBlock label="Films" layout="grid"><LiveNumber :value="films" /></StatBlock>
      <StatBlock label="Shows" layout="grid">—</StatBlock>
      <StatBlock label="Errors" layout="grid">0</StatBlock>
    </div>
    <StatBlock label="films on this server" layout="inline"><LiveNumber :value="films" /></StatBlock>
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
