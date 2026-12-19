<script setup lang="ts">
import type { PropType } from "vue";
import Icon, { type IconName } from "../parts/Icon.vue";
import { lookClass, type Look } from "../parts/look.ts";
import { toneRules, type ButtonSize, type Tone } from "./tones.ts";

defineProps({
  tone: { type: String as PropType<Tone>, default: "ghost" },
  size: { type: String as PropType<ButtonSize>, default: "regular" },
  icon: { type: String as PropType<IconName>, required: true },
  label: { type: String, required: true },
  on: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
</script>

<template>
  <button
    type="button"
    class="ai-control ai-button icon-only"
    :class="[tone, size, lookClass(look), { 'ai-fills': toneRules[tone].fillsUnderPointer }]"
    :aria-label="label"
    :title="label"
    :aria-pressed="on"
    :disabled="disabled"
  >
    <Icon :name="icon" :size="size === 'small' ? 'small' : 'default'" :filled="on === true" />
  </button>
</template>
