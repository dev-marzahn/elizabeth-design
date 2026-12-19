<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import AddButton from "../../../parts/AddButton.vue";
import { interactionStates, named } from "../../../parts/states.ts";
import { addButtonSizes } from "./tones.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const shown = computed(() => named(interactionStates, props.state));
</script>

<template>
  <AddButton :size="named(addButtonSizes, variant)" :look="shown.look" :disabled="shown.disabled">Create a preset</AddButton>
</template>
