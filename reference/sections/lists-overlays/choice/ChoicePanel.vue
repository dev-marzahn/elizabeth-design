<script setup lang="ts">
import Button from "../../../parts/Button.vue";
import ProgressArc from "../../../parts/ProgressArc.vue";
import TextInput from "../../../parts/TextInput.vue";
import ChoiceRow from "./ChoiceRow.vue";
import type { ChoiceGroup, ChoiceStatus } from "./choices.ts";

withDefaults(
  defineProps<{
    titleId: string;
    title: string;
    groups: readonly ChoiceGroup[];
    current: string;
    status?: ChoiceStatus;
    searchLabel?: string | null;
  }>(),
  { status: "choices", searchLabel: null },
);
defineEmits<{ pick: [key: string]; retry: []; cancel: [] }>();
const query = defineModel<string>("query", { default: "" });
</script>

<template>
  <div class="choice-panel">
    <h4 :id="titleId" class="title type-title-large">{{ title }}</h4>
    <TextInput v-if="searchLabel" v-model="query" kind="search" :placeholder="searchLabel" :aria-label="searchLabel" />
    <div class="content">
      <p v-if="status === 'loading'" class="in-place type-body-medium" role="status"><ProgressArc /> Loading choices</p>
      <div v-else-if="status === 'failed'" class="in-place" role="status">
        <p class="type-body-medium">Couldn't load the choices.</p>
        <Button tone="secondary" @press="$emit('retry')">Retry</Button>
      </div>
      <p v-else-if="status === 'empty'" class="in-place type-body-medium" role="status">Nothing matches “{{ query }}”.</p>
      <div v-else class="groups" role="radiogroup" :aria-labelledby="titleId">
        <section v-for="group in groups" :key="group.label ?? 'all'" class="group">
          <h5 v-if="group.label" class="group-label type-label-medium">{{ group.label }}</h5>
          <ChoiceRow
            v-for="choice in group.choices"
            :key="choice.key"
            :choice="choice"
            :current="choice.key === current"
            @pick="$emit('pick', choice.key)"
          />
        </section>
      </div>
    </div>
    <div class="actions">
      <Button tone="ghost" @press="$emit('cancel')">Cancel</Button>
    </div>
  </div>
</template>

<style scoped>
.choice-panel {
  display: grid;
  gap: var(--space-12);
  padding: var(--space-20);
  text-align: start;
}

.title {
  margin: 0;
  color: var(--text);
}

.groups {
  display: grid;
  gap: var(--space-8);
}

.group {
  display: grid;
}

.group-label {
  margin: 0;
  padding-block: var(--space-4);
  padding-inline: var(--space-12);
  color: var(--text-muted);
}

.in-place {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
  margin: 0;
  padding-block: var(--space-12);
  color: var(--text-muted);
}

.in-place > p {
  margin: 0;
}

.actions {
  display: flex;
  justify-content: flex-end;
}
</style>
