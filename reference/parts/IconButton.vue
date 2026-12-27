<script setup lang="ts">
import type { PropType } from "vue";
import { hasContainer, sizeRules, type ButtonShape, type ButtonSize, type IconButtonWidth, type Tone } from "./buttons.ts";
import Icon from "./Icon.vue";
import type { IconName } from "./icons.ts";
import type { Look } from "./states.ts";

defineProps({
  tone: { type: String as PropType<Tone>, default: "text" },
  size: { type: String as PropType<ButtonSize>, default: "s" },
  shape: { type: String as PropType<ButtonShape>, default: "round" },
  width: { type: String as PropType<IconButtonWidth>, default: "uniform" },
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
    class="rp-control rp-sized rp-reach rp-button icon-only"
    :class="[tone, size, shape, width, look, { contained: hasContainer(tone) }]"
    :aria-label="label"
    :title="label"
    :aria-pressed="on"
    :disabled="disabled"
  >
    <span class="rp-state-layer" />
    <slot>
      <Icon v-if="icon" :name="icon" :size="sizeRules[size].iconOnly" :filled="on === true" />
    </slot>
  </button>
</template>
