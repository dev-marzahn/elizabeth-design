<script setup lang="ts">
import { computed, ref } from "vue";
import Field from "./Field.vue";
import { regionOptions } from "./fields.ts";
import Select from "./Select.vue";
import TextInput from "../../../parts/TextInput.vue";

const name = ref("Quarterly report");
const region = ref<string>();
const nameError = computed(() => (name.value.trim() === "" ? "Enter a name" : undefined));
</script>

<template>
  <div class="ai-live-fields">
    <Field v-slot="control" label="Name" hint="Shown on the shared link" :error="nameError">
      <TextInput
        :id="control.id"
        v-model="name"
        :described-by="control.describedBy"
        :invalid="control.invalid"
        placeholder="For example, Quarterly report"
      />
    </Field>
    <Field v-slot="control" label="Region">
      <Select
        :id="control.id"
        v-model="region"
        :described-by="control.describedBy"
        :invalid="control.invalid"
        :options="regionOptions"
        placeholder="Choose a region"
      />
    </Field>
  </div>
</template>

<style scoped>
.ai-live-fields {
  display: grid;
  gap: var(--space-16);
  min-inline-size: 0;
}
</style>
