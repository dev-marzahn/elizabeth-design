<script setup lang="ts">
import { named, sampleProps } from "../../../parts/states.ts";
import MissingValue from "./MissingValue.vue";
import StatBlock from "./StatBlock.vue";

defineProps(sampleProps);

const shownValues = { Value: "1284", "Measured zero": "0" } as const;
const layouts = { StatGrid: "grid", InlineStat: "inline" } as const;
</script>

<template>
  <StatBlock label="Films" :layout="named(layouts, variant)">
    <MissingValue v-if="state === 'Missing'" />
    <template v-else>{{ named(shownValues, state) }}</template>
  </StatBlock>
</template>
