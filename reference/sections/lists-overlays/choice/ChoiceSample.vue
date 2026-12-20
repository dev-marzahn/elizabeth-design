<script setup lang="ts">
import { computed, useId } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { hasFlag, stateNamed } from "../../../parts/states.ts";
import ChoiceSheet from "./ChoiceSheet.vue";
import { type ChoiceStatus, choiceTables, modelScope, models, sortOrders } from "./choices.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const frozen = computed(() => stateNamed(props.state));
const titleId = useId();
const status = computed<ChoiceStatus>(() => {
  if (hasFlag(frozen.value, "is-loading")) return "loading";
  if (hasFlag(frozen.value, "is-empty")) return "empty";
  if (hasFlag(frozen.value, "is-failed")) return "failed";
  return "choices";
});
</script>

<template>
  <div class="lo-screen" data-density="dense">
    <div class="lo-scrim" />
    <div class="lo-sheet frozen lo-raised" role="dialog" :aria-labelledby="titleId">
      <ChoiceSheet
        v-if="size === choiceTables.choiceSheet.title"
        :title-id="titleId"
        title="Sort sources"
        :groups="sortOrders"
        current="newest"
      />
      <ChoiceSheet
        v-else
        :title-id="titleId"
        title="Model"
        :groups="status === 'empty' ? [] : models"
        current="quill"
        :status="status"
        :scope="modelScope"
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
