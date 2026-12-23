<script setup lang="ts">
import { computed, ref, useId } from "vue";
import Overlay from "../dialog/Overlay.vue";
import Button from "../../../parts/Button.vue";
import ChoiceSheet from "./ChoiceSheet.vue";
import { labelOf, manyModels, matching, modelScope, sortOrders } from "./choices.ts";

const opened = ref<"sort" | "model" | null>(null);
const sort = ref("newest");
const model = ref("quill");
const query = ref("");
const sortTitle = useId();
const modelTitle = useId();
const shownModels = computed(() => matching(manyModels, query.value));

function openModels(): void {
  query.value = "";
  opened.value = "model";
}

function pickSort(key: string): void {
  sort.value = key;
  opened.value = null;
}

function pickModel(key: string): void {
  model.value = key;
  opened.value = null;
}
</script>

<template>
  <div class="live-choices" data-density="dense">
    <Button tone="outlined" aria-haspopup="dialog" @press="opened = 'sort'">Sort: {{ labelOf(sortOrders, sort) }}</Button>
    <Button tone="outlined" aria-haspopup="dialog" @press="openModels">Model: {{ labelOf(manyModels, model) }}</Button>

    <Overlay :open="opened === 'sort'" placement="bottom" :labelledby="sortTitle" @dismiss="opened = null">
      <ChoiceSheet :title-id="sortTitle" title="Sort sources" :groups="sortOrders" :current="sort" @pick="pickSort" @cancel="opened = null" />
    </Overlay>

    <Overlay class="phone-high" :open="opened === 'model'" placement="bottom" :labelledby="modelTitle" @dismiss="opened = null">
      <ChoiceSheet
        v-model:query="query"
        :title-id="modelTitle"
        title="Model"
        :groups="shownModels"
        :current="model"
        :status="shownModels.length === 0 ? 'empty' : 'choices'"
        :scope="modelScope(manyModels)"
        @pick="pickModel"
        @cancel="opened = null"
      />
    </Overlay>
  </div>
</template>

<style scoped>
.live-choices {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}
</style>
