<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import Button from "../../../parts/Button.vue";
import SearchInput from "../../../parts/SearchInput.vue";
import Segmented from "../../../parts/Segmented.vue";
import { named } from "../../../parts/states.ts";
import TextInput from "../../../parts/TextInput.vue";
import Field from "../parts/Field.vue";
import { searchShortcut } from "../parts/searchShortcut.ts";
import Select from "../parts/Select.vue";
import { controlSizes } from "./sizes.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const size = computed(() => named(controlSizes, props.size));
const plan = "Default plan";
const report = "Weekly report";
const models = { one: "model", other: "models" };
</script>

<template>
  <div class="line">
    <Button tone="filled" icon="check" :size="size">Save</Button>
    <TextInput class="flexible" aria-label="Name" :size="size" :model-value="report" />
    <Select class="flexible" :options="[plan]" :placeholder="plan" :size="size" :model-value="plan" />
    <SearchInput class="flexible" :scope="models" :shortcut="searchShortcut" :size="size" />
    <Segmented caption="Period" caption-hidden :options="['Day', 'Week']" :size="size" model-value="Day" />
    <Field v-if="size === 'm'" v-slot="control" class="flexible" label="Name">
      <TextInput v-bind="control" :model-value="report" />
    </Field>
  </div>
</template>

<style scoped>
.line {
  display: flex;
  flex-wrap: var(--line-wrap);
  align-items: center;
  gap: var(--space-16) var(--space-12);
  padding-inline-end: var(--ring-room);
}

.flexible {
  flex: 1 0 auto;
  inline-size: max-content;
  min-inline-size: calc(var(--space-32) * 4);
  max-inline-size: 100%;
}

.flexible :deep(.rp-bare-input) {
  field-sizing: content;
}
</style>
