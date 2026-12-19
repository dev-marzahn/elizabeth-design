<script setup lang="ts">
import { named, sampleProps } from "../../../parts/states.ts";
import StatBlock from "./StatBlock.vue";

defineProps(sampleProps);

const shownValues = { Value: "1284", Missing: "—", "Measured zero": "0" } as const;
const layouts = { StatGrid: "grid", InlineStat: "inline" } as const;
</script>

<template>
  <StatBlock label="Films" :layout="named(layouts, variant)">{{ named(shownValues, state) }}</StatBlock>
</template>
