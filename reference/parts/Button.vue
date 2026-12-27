<script setup lang="ts">
import { computed, type PropType } from "vue";
import { carriesChip, hasContainer, sizeRules, type ButtonShape, type ButtonSize, type Tone } from "./buttons.ts";
import Icon from "./Icon.vue";
import type { IconName } from "./icons.ts";
import ProgressArc from "./ProgressArc.vue";
import type { Look } from "./states.ts";

const props = defineProps({
  tone: { type: String as PropType<Tone>, required: true },
  size: { type: String as PropType<ButtonSize>, default: "s" },
  shape: { type: String as PropType<ButtonShape>, default: "round" },
  icon: { type: String as PropType<IconName | undefined>, default: undefined },
  busy: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});

const emit = defineEmits<{ press: [] }>();
const rules = computed(() => sizeRules[props.size]);
const chip = computed(() => carriesChip(props.tone) && props.icon !== undefined);
</script>

<template>
  <button
    type="button"
    class="rp-control rp-sized rp-reach rp-button"
    :class="[tone, size, shape, look, rules.labelType, { contained: hasContainer(tone), 'with-chip': chip }]"
    :disabled="disabled"
    :aria-busy="busy || undefined"
    :aria-disabled="busy || undefined"
    @click="busy || emit('press')"
  >
    <span class="rp-state-layer" />
    <slot name="lead" />
    <span><slot /></span>
    <span v-if="chip" class="chip">
      <ProgressArc v-if="busy" />
      <Icon v-else-if="icon" :name="icon" :size="rules.chipIcon" />
    </span>
    <ProgressArc v-else-if="busy" />
    <Icon v-else-if="icon" :name="icon" :size="rules.icon" />
  </button>
</template>

<style scoped>
.chip {
  display: grid;
  place-items: center;
  inline-size: var(--chip);
  block-size: var(--chip);
  border-radius: var(--radius-pill);
  background-color: var(--accent-chip);
}

[aria-busy="true"] {
  cursor: progress;
}
</style>
