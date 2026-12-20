<script setup lang="ts">
import type { SampleProps } from "../../../src/entry.ts";
import { named } from "../../../parts/states.ts";
import KbdSample from "./KbdSample.vue";
import SearchInputSample from "./SearchInputSample.vue";

defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const sampleBySize = { SearchInput: SearchInputSample, Kbd: KbdSample };
</script>

<template>
  <component :is="named(sampleBySize, size)" :variant="variant" :state="state" />
</template>
