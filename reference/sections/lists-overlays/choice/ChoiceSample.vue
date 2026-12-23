<script setup lang="ts">
import { computed, useId } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { hasFlag, named, stateNamed } from "../../../parts/states.ts";
import { scrollPositions } from "../parts/scrollPositions.ts";
import ChoiceSheet from "./ChoiceSheet.vue";
import { type ChoiceStatus, choiceTables, manyModels, modelScope, models, sortOrders } from "./choices.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const titleId = useId();

function statusOf(state: string): ChoiceStatus {
  const frozen = stateNamed(state);
  if (hasFlag(frozen, "is-loading")) return "loading";
  if (hasFlag(frozen, "is-empty")) return "empty";
  if (hasFlag(frozen, "is-failed")) return "failed";
  return "choices";
}

const sheet = computed(() => {
  if (props.size === choiceTables.choiceSheet.title) return { title: "Sort sources", groups: sortOrders, current: "newest" };
  const picker = { title: "Model", current: "quill" };
  if (props.size === choiceTables.scrolled.title) {
    return { ...picker, groups: manyModels, scope: modelScope(manyModels), frozenAt: named(scrollPositions, props.state) };
  }
  const status = statusOf(props.state);
  const results = status === "empty" ? { groups: [], query: "Atlas" } : { groups: models };
  return { ...picker, ...results, status, scope: modelScope(models) };
});
</script>

<template>
  <div class="lo-screen tall" data-density="dense">
    <div class="lo-scrim" />
    <div class="lo-frame lo-sheet frozen lo-raised" role="dialog" :aria-labelledby="titleId">
      <ChoiceSheet :title-id="titleId" v-bind="sheet" />
    </div>
  </div>
</template>
