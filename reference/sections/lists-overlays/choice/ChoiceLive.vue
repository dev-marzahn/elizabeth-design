<script setup lang="ts">
import { computed, ref, useId } from "vue";
import Overlay from "../dialog/Overlay.vue";
import Button from "../../../parts/Button.vue";
import ChoicePanel from "./ChoicePanel.vue";
import { labelOf, matching, models, sortOrders } from "./choices.ts";

const opened = ref<"sort" | "model" | null>(null);
const sort = ref("newest");
const model = ref("quill");
const query = ref("");
const sortTitle = useId();
const modelTitle = useId();
const shownModels = computed(() => matching(models, query.value));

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
    <Button tone="secondary" aria-haspopup="dialog" @press="opened = 'sort'">Sort: {{ labelOf(sortOrders, sort) }}</Button>
    <Button tone="secondary" aria-haspopup="dialog" @press="openModels">Model: {{ labelOf(models, model) }}</Button>

    <Overlay :open="opened === 'sort'" placement="bottom" :labelledby="sortTitle" @dismiss="opened = null">
      <ChoicePanel :title-id="sortTitle" title="Sort sources" :groups="sortOrders" :current="sort" @pick="pickSort" @cancel="opened = null" />
    </Overlay>

    <Overlay :open="opened === 'model'" placement="bottom" :labelledby="modelTitle" @dismiss="opened = null">
      <ChoicePanel
        v-model:query="query"
        :title-id="modelTitle"
        title="Model"
        :groups="shownModels"
        :current="model"
        :status="shownModels.length === 0 ? 'empty' : 'choices'"
        search-label="Search models"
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
