<script setup lang="ts">
import { computed, type PropType } from "vue";
import Glyph from "../parts/Glyph.vue";
import { frozenStateClass, type PressableState } from "../parts/sampleState.ts";
import SettingSwitch from "./SettingSwitch.vue";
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

const disabled = computed(() => props.state === "Disabled");
const pressable = computed(() => props.kind !== "dropdown");
const switchSemantics = computed(() => (props.kind === "switch" ? { role: "switch", "aria-checked": on.value } : {}));

function press(): void {
  if (props.kind === "switch") on.value = !on.value;
}
</script>

<template>
  <component
    :is="pressable ? 'button' : 'label'"
    class="row cf-setting-row cf-control"
    :class="[frozenStateClass(state), { stacked }]"
    v-bind="pressable ? { type: 'button', disabled, ...switchSemantics } : {}"
    @click="press"
  >
    <span class="cf-setting-copy">
      <span class="type-title-medium">{{ title }}</span>
      <span class="cf-setting-explanation type-body-medium">{{ explanation }}</span>
    </span>
    <span class="cf-setting-trailing">
      <Glyph v-if="kind === 'chevron'" name="chevron" class="cf-muted" />
      <span v-else-if="kind === 'dropdown'" class="cf-setting-dropdown cf-muted">
        <select v-model="choice" class="picker type-label-large" :disabled="disabled">
          <option v-for="option in options" :key="option">{{ option }}</option>
        </select>
        <Glyph name="expand" />
      </span>
      <SettingSwitch v-else :on="on" />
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
