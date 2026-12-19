<script lang="ts">
export type InputKind = "single" | "multiline" | "masked" | "read-only";
</script>

<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../parts/Icon.vue";
import { lookClass, type Look } from "../parts/look.ts";

defineProps({
  kind: { type: String as PropType<InputKind>, default: "single" },
  id: { type: String as PropType<string | undefined>, default: undefined },
  describedBy: { type: String as PropType<string | undefined>, default: undefined },
  placeholder: { type: String as PropType<string | undefined>, default: undefined },
  invalid: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const value = defineModel<string>({ default: "" });
</script>

<template>
  <div class="ai-control ai-field-box text-input" :class="[kind, lookClass(look)]">
    <textarea
      v-if="kind === 'multiline'"
      :id="id"
      v-model="value"
      class="ai-bare-input type-body-large"
      :placeholder="placeholder"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
    />
    <input
      v-else
      :id="id"
      v-model="value"
      class="ai-bare-input type-body-large"
      :type="kind === 'masked' ? 'password' : 'text'"
      :readonly="kind === 'read-only'"
      :placeholder="placeholder"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
    />
    <Transition name="ai-fade">
      <span v-if="invalid" class="invalid-mark"><Icon name="error" size="small" /></span>
    </Transition>
  </div>
</template>

<style scoped>
.multiline {
  align-items: start;
  padding-block: var(--space-12);
}

textarea {
  min-block-size: calc(var(--type-body-large-line-height) * 3);
  resize: vertical;
}

.invalid-mark {
  display: grid;
  color: var(--danger-text);
}
</style>
