<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { named, interactionFlags, stateNamed } from "../../../parts/states.ts";
import Snackbar from "./Snackbar.vue";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const frozen = computed(() => stateNamed(props.state));
const snackbars: Readonly<Record<string, { message: string; action: string | null }>> = {
  Message: { message: "Draft saved", action: null },
  "With action": { message: "Archived Margaret", action: "Undo" },
};
const snackbar = computed(() => named(snackbars, props.variant));
</script>

<template>
  <div class="snackbar-sample" data-density="dense">
    <Snackbar :message="snackbar.message" :action="snackbar.action" :flags="interactionFlags(frozen)" />
  </div>
</template>

<style scoped>
.snackbar-sample {
  inline-size: var(--lo-stage-snackbar-inline);
}
</style>
