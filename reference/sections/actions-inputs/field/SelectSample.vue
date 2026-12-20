<script setup lang="ts">
import { computed } from "vue";
import { named } from "../../../parts/states.ts";
import Field from "./Field.vue";
import { regionOptions, selectError, selectStates, selectVariants } from "./fields.ts";
import Select from "./Select.vue";

const props = defineProps<{ variant: string; state: string }>();
const select = computed(() => named(selectVariants, props.variant));
const shown = computed(() => named(selectStates, props.state));
</script>

<template>
  <Field v-slot="control" label="Region" :error="shown.invalid ? selectError : undefined">
    <Select
      :id="control.id"
      :described-by="control.describedBy"
      :invalid="control.invalid"
      :options="shown.empty ? [] : regionOptions"
      placeholder="Choose a region"
      :model-value="select.chosen"
      :loading="shown.loading"
      :look="shown.look"
      :disabled="shown.disabled"
    />
  </Field>
</template>
