<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import SwitchMark from "../../../parts/SwitchMark.vue";
import "./setting-row.css";

defineProps({
  kind: { type: String as PropType<"chevron" | "dropdown" | "switch">, required: true },
  title: { type: String, required: true },
  explanation: { type: String, required: true },
  choice: { type: String, default: "" },
  stacked: { type: Boolean, default: false },
});
</script>

<template>
  <div class="cf-setting-row" :class="{ stacked }" aria-hidden="true">
    <span class="cf-setting-copy">
      <span class="type-title-medium"><span class="cf-bone">{{ title }}</span></span>
      <span class="cf-setting-explanation type-body-medium"><span class="cf-bone">{{ explanation }}</span></span>
    </span>
    <span class="cf-setting-trailing control">
      <Icon size="inline" v-if="kind === 'chevron'" name="chevron" />
      <span v-else-if="kind === 'dropdown'" class="cf-setting-dropdown type-label-large">
        {{ choice }}
        <Icon size="inline" name="expand" />
      </span>
      <SwitchMark v-else :on="false" />
    </span>
  </div>
</template>

<style scoped>
.control {
  border-radius: var(--radius-pill);
  background-color: var(--surface-2);
}

.control > * {
  visibility: hidden;
}
</style>
