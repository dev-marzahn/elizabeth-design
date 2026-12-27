<script setup lang="ts">
import { computed } from "vue";
import { named } from "../../../parts/states.ts";
import Field from "../parts/Field.vue";
import { inputStates, inputVariants } from "./fields.ts";
import TextInput from "../../../parts/TextInput.vue";

const props = defineProps<{ variant: string; state: string }>();
const input = computed(() => named(inputVariants, props.variant));
const shown = computed(() => named(inputStates, props.state));
</script>

<template>
  <Field v-slot="control" :label="input.label" :error="shown.invalid ? input.error : undefined">
    <TextInput
      v-bind="control"
      :kind="input.kind"
      :model-value="input.value"
      :placeholder="input.placeholder"
      :look="shown.look"
      :disabled="shown.disabled"
    />
  </Field>
</template>
