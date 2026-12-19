<script setup lang="ts">
import { computed, useId } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { named, hasFlag, interactionFlags, stateNamed } from "../../../parts/states.ts";
import ChoicePanel from "./ChoicePanel.vue";
import ChoiceRow from "./ChoiceRow.vue";
import { type ChoiceStatus, choiceTables, models, quill, sortOrders } from "./choices.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const frozen = computed(() => stateNamed(props.state));
const titleId = useId();
const rowCurrent: Readonly<Record<string, boolean>> = { Plain: false, Current: true };
const current = computed(() => (props.size === choiceTables.choiceRow.title ? named(rowCurrent, props.variant) : null));
const status = computed<ChoiceStatus>(() => {
  if (hasFlag(frozen.value, "is-loading")) return "loading";
  if (hasFlag(frozen.value, "is-empty")) return "empty";
  if (hasFlag(frozen.value, "is-failed")) return "failed";
  return "choices";
});
</script>

<template>
  <div v-if="current !== null" class="rp-menu lo-fit" role="radiogroup" aria-label="Model" data-density="dense">
    <ChoiceRow :choice="quill" :current="current" :flags="interactionFlags(frozen)" />
  </div>
  <div v-else class="lo-screen" data-density="dense">
    <div class="lo-scrim" />
    <div class="lo-sheet frozen lo-raised" role="dialog" :aria-labelledby="titleId">
      <ChoicePanel
        v-if="size === choiceTables.choiceSheet.title"
        :title-id="titleId"
        title="Sort sources"
        :groups="sortOrders"
        current="newest"
      />
      <ChoicePanel
        v-else
        :title-id="titleId"
        title="Model"
        :groups="models"
        current="quill"
        :status="status"
        search-label="Search models"
        :query="status === 'empty' ? 'Atlas' : ''"
      />
    </div>
  </div>
</template>

<style scoped>
.lo-screen {
  block-size: var(--lo-stage-tall-phone-block);
}
</style>
