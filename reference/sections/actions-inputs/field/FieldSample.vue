<script setup lang="ts">
import type { SampleProps } from "../../../src/entry.ts";
import { named } from "../../../parts/states.ts";
import InputSample from "./InputSample.vue";
import SelectSample from "./SelectSample.vue";

defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const sampleBySize = { Input: InputSample, Select: SelectSample };
</script>

<template>
  <component :is="named(sampleBySize, size)" :variant="variant" :state="state" />
</template>
