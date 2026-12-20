<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import Choice from "../../../parts/Choice.vue";
import { interactionStates, named } from "../../../parts/states.ts";
import { choiceVariants } from "./choices.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const choice = computed(() => named(choiceVariants, props.variant));
const shown = computed(() => named(interactionStates, props.state));
</script>

<template>
  <Choice
    :kind="choice.kind"
    :value="choice.value"
    :label="choice.label"
    :icons="choice.icons"
    :invalid="choice.invalid"
    :look="shown.look"
    :disabled="shown.disabled"
  />
</template>
