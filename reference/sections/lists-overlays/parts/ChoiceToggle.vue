<script setup lang="ts" generic="Value extends string">
import { useId } from "vue";

defineProps<{ label: string; options: readonly { readonly value: Value; readonly label: string }[] }>();
const chosen = defineModel<Value>({ required: true });
const labelId = useId();
</script>

<template>
  <div class="choice-toggle" role="group" :aria-labelledby="labelId">
    <span :id="labelId" class="caption type-label-medium">{{ label }}</span>
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="lo-control shared-fills option type-label-large"
      :aria-pressed="option.value === chosen"
      @click="chosen = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.choice-toggle {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
}

.caption {
  margin-inline-end: var(--space-8);
  color: var(--text-muted);
}

.option {
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border: var(--hairline) solid transparent;
  border-radius: var(--radius-brand);
  background: transparent;
  color: var(--text-muted);
}

.option[aria-pressed="true"] {
  border-color: var(--border-strong);
  background: var(--surface);
  color: var(--text);
}
</style>
