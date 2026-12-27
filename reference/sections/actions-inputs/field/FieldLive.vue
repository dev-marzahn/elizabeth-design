<script setup lang="ts">
import { computed, ref } from "vue";
import Field from "../parts/Field.vue";
import { regionOptions } from "./fields.ts";
import Select from "../parts/Select.vue";
import TextInput from "../../../parts/TextInput.vue";

const name = ref("Quarterly report");
const region = ref<string>();
const nameError = computed(() => (name.value.trim() === "" ? "Enter a name" : undefined));
</script>

<template>
  <div class="ai-live-fields">
    <Field v-slot="control" label="Name" hint="Shown on the shared link" :error="nameError">
      <TextInput
        v-bind="control"
        v-model="name"
        placeholder="Quarterly report"
      />
    </Field>
    <Field v-slot="control" label="Region">
      <Select
        v-bind="control"
        v-model="region"
        :options="regionOptions"
        placeholder="Choose a region"
      />
    </Field>
  </div>
</template>

<style scoped>
.ai-live-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-16);
  inline-size: var(--ai-stage-fields-inline);
  max-inline-size: 100%;
}
</style>
