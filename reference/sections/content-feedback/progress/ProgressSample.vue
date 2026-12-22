<script setup lang="ts">
import { named, sampleProps } from "../../../parts/states.ts";
import ProgressBar from "./ProgressBar.vue";
import { edgeValues, shares, tones } from "./samples.ts";

defineProps(sampleProps);
</script>

<template>
  <ProgressBar v-if="size === 'Edge values'" :label="variant" v-bind="named(edgeValues, state)" />
  <ProgressBar
    v-else
    v-bind="named(tones, variant)"
    :percent="named(shares, state)"
    :dir="size === 'Right to left' ? 'rtl' : undefined"
  />
</template>
