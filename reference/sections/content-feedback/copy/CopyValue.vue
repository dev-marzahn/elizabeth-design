<script setup lang="ts">
import { computed, type PropType, ref } from "vue";
import type { PressableState } from "../../../parts/states.ts";
import CopyButton from "./CopyButton.vue";
import CopyFailureNote from "./CopyFailureNote.vue";

const props = defineProps({
  state: { type: String as PropType<PressableState>, default: "Rest" },
  copied: { type: Boolean, default: false },
  copyFailed: { type: Boolean, default: false },
});

const value = "rg-7Q4M-2KXD";
const failed = ref(false);
const showsFailure = computed(() => failed.value || props.copyFailed);
const button = ref<InstanceType<typeof CopyButton>>();

defineExpose({ showCopied: () => button.value?.showCopied() });
</script>

<template>
  <div class="copy-value">
    <p class="line">
      <span class="cf-muted type-label-medium">Pairing code</span>
      <code class="value type-code">{{ value }}</code>
      <CopyButton ref="button" size="xs" :text="value" :state="state" :copied="copied" @copied="failed = false" @failed="failed = true" />
    </p>
    <CopyFailureNote :shown="showsFailure" @dismiss="failed = false">Couldn’t copy. Select the code and copy it by hand.</CopyFailureNote>
  </div>
</template>

<style scoped>
.copy-value {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
}

.copy-value.centred {
  justify-items: center;
}

.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4) var(--space-8);
  margin: 0;
}

.value {
  user-select: all;
}
</style>
