<script setup lang="ts">
import { computed, type PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import { hasFlag, interactionFlags, type PressableState } from "../../../parts/states.ts";
import SwitchMark from "../../../parts/SwitchMark.vue";
import "./setting-row.css";

const props = defineProps({
  kind: { type: String as PropType<"chevron" | "dropdown" | "switch">, required: true },
  title: { type: String, required: true },
  explanation: { type: String, required: true },
  options: { type: Array as PropType<readonly string[]>, default: () => [] },
  state: { type: String as PropType<PressableState>, default: "Rest" },
  stacked: { type: Boolean, default: false },
});
const on = defineModel<boolean>("on", { default: false });
const choice = defineModel<string>("choice", { default: "" });

const disabled = computed(() => hasFlag(props.state, "is-disabled"));
const pressable = computed(() => props.kind !== "dropdown");
const switchSemantics = computed(() => (props.kind === "switch" ? { role: "switch", "aria-checked": on.value } : {}));

function press(): void {
  if (props.kind === "switch") on.value = !on.value;
}
</script>

<template>
  <component
    :is="pressable ? 'button' : 'label'"
    class="row cf-setting-row rp-control rp-fills rp-bare"
    :class="[interactionFlags(state), { stacked }]"
    v-bind="pressable ? { type: 'button', disabled, ...switchSemantics } : {}"
    @click="press"
  >
    <span class="cf-setting-copy">
      <span class="type-title-medium">{{ title }}</span>
      <span class="cf-setting-explanation type-body-medium">{{ explanation }}</span>
    </span>
    <span class="cf-setting-trailing">
      <Icon size="inline" v-if="kind === 'chevron'" name="chevron" class="cf-muted" />
      <span v-else-if="kind === 'dropdown'" class="cf-setting-dropdown cf-muted">
        <select v-model="choice" class="picker type-label-large" :disabled="disabled">
          <option v-for="option in options" :key="option">{{ option }}</option>
        </select>
        <Icon size="inline" name="expand" />
      </span>
      <SwitchMark v-else :on="on" />
    </span>
  </component>
</template>

<style scoped>
label.row:has(.picker:focus-visible)::before {
  opacity: 1;
  transition: none;
}

.picker {
  appearance: none;
  padding: 0;
  border: none;
  outline: none;
  background-color: transparent;
  color: inherit;
  cursor: pointer;
}
</style>
