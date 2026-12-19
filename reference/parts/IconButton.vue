<script setup lang="ts">
import type { PropType } from "vue";
import { toneRules, type ButtonSize, type Tone } from "./buttons.ts";
import Icon from "./Icon.vue";
import type { IconName } from "./icons.ts";
import type { Look } from "./states.ts";

defineProps({
  tone: { type: String as PropType<Tone>, default: "ghost" },
  size: { type: String as PropType<ButtonSize>, default: "regular" },
  icon: { type: String as PropType<IconName | undefined>, default: undefined },
  label: { type: String, required: true },
  on: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
</script>

<template>
  <button
    type="button"
    class="rp-control rp-reach rp-button icon-only"
    :class="[tone, size, look, { 'rp-fills': toneRules[tone].fillsUnderPointer }]"
    :aria-label="label"
    :title="label"
    :aria-pressed="on"
    :disabled="disabled"
  >
    <slot>
      <Icon v-if="icon" :name="icon" :size="size === 'small' ? 'small' : 'default'" :filled="on === true" />
    </slot>
  </button>
</template>
