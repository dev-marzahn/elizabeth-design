<script setup lang="ts">
import { computed } from "vue";
import { oneOf, sampleProps } from "../../../parts/states.ts";
import StatusLabel from "../../../parts/StatusLabel.vue";
import { statuses } from "../../../parts/statuses.ts";
import RunningLine from "./RunningLine.vue";

const props = defineProps(sampleProps);

const status = computed(() => oneOf(statuses, props.variant));
</script>

<template>
  <RunningLine v-if="size === 'RunningLine'" />
  <StatusLabel v-else :status="status" />
</template>
