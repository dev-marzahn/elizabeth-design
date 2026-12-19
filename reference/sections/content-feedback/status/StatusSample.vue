<script setup lang="ts">
import { computed } from "vue";
import { oneOf, sampleProps } from "../../../parts/states.ts";
import RunningLine from "./RunningLine.vue";
import StatusLabel from "./StatusLabel.vue";
import { statuses } from "./statuses.ts";

const props = defineProps(sampleProps);

const status = computed(() => oneOf(statuses, props.variant));
</script>

<template>
  <RunningLine v-if="size === 'RunningLine'" />
  <StatusLabel v-else :status="status" />
</template>
