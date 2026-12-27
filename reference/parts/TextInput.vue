<script lang="ts">
export type InputKind = "single" | "search" | "multiline" | "masked" | "read-only";

const inputTypes: Readonly<Record<Exclude<InputKind, "multiline">, string>> = {
  single: "text",
  search: "search",
  masked: "password",
  "read-only": "text",
};
</script>

<script setup lang="ts">
import { computed, useAttrs, type PropType } from "vue";
import Icon from "./Icon.vue";
import { controlSizeRules, type ControlSize } from "./sizes.ts";
import type { Look } from "./states.ts";

defineOptions({ inheritAttrs: false });

defineProps({
  kind: { type: String as PropType<InputKind>, default: "single" },
  size: { type: String as PropType<ControlSize>, default: "s" },
  id: { type: String as PropType<string | undefined>, default: undefined },
  describedBy: { type: String as PropType<string | undefined>, default: undefined },
  placeholder: { type: String as PropType<string | undefined>, default: undefined },
  invalid: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const value = defineModel<string>({ default: "" });

const attrs = useAttrs();
const boxAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});
</script>

<template>
  <label class="rp-control rp-sized rp-field-box text-input type-body-large" :class="[kind, size, look]" :data-empty="value === '' || undefined" v-bind="boxAttrs">
    <textarea
      v-if="kind === 'multiline'"
      v-bind="inputAttrs"
      :id="id"
      v-model="value"
      class="rp-bare-input"
      :placeholder="placeholder"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
    />
    <input
      v-else
      v-bind="inputAttrs"
      :id="id"
      v-model="value"
      class="rp-bare-input"
      :type="inputTypes[kind]"
      :readonly="kind === 'read-only'"
      :placeholder="placeholder"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
    />
    <Transition name="rp-fade">
      <span v-if="invalid" class="invalid-mark"><Icon name="error" :size="controlSizeRules[size].icon" /></span>
    </Transition>
  </label>
</template>

<style scoped>
.multiline {
  align-items: start;
  padding-block: var(--field-edge, var(--space-12));
}

textarea {
  box-sizing: content-box;
  min-block-size: calc(var(--type-body-large-line-height) * 3);
  resize: vertical;
}

.invalid-mark {
  display: grid;
  color: var(--danger-text);
}
</style>
