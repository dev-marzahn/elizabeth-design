<script setup lang="ts">
import { computed } from "vue";
import { named, sampleProps } from "../../../parts/states.ts";
import CodeBlock from "./CodeBlock.vue";
import CopyValue from "./CopyValue.vue";

const props = defineProps(sampleProps);

const copyButtonStates = {
  Rest: { state: "Rest", copied: false, copyFailed: false },
  Hover: { state: "Hover", copied: false, copyFailed: false },
  Focus: { state: "Focus", copied: false, copyFailed: false },
  Pressed: { state: "Pressed", copied: false, copyFailed: false },
  Disabled: { state: "Disabled", copied: false, copyFailed: false },
  Copied: { state: "Rest", copied: true, copyFailed: false },
  Failed: { state: "Rest", copied: false, copyFailed: true },
} as const;
const codeBlockStates = {
  "Body only": { header: false, copyFailed: false },
  "With header": { header: true, copyFailed: false },
  "Copy failed": { header: true, copyFailed: true },
} as const;

const copyValue = computed(() => named(copyButtonStates, props.state));
const codeBlock = computed(() => ({
  ...named(codeBlockStates, props.state),
  sunken: named({ "On its own": false, "Inside a panel": true }, props.variant),
}));
</script>

<template>
  <CopyValue v-if="size === 'CopyButton'" class="centred" v-bind="copyValue" />
  <CodeBlock v-else-if="!codeBlock.sunken" v-bind="codeBlock" />
  <section v-else class="host cf-panel cf-inset">
    <h3 class="title type-title-medium">Connect a server</h3>
    <CodeBlock v-bind="codeBlock" />
  </section>
</template>

<style scoped>
.host {
  display: grid;
  gap: var(--space-12);
  min-inline-size: 0;
}

.title {
  margin: 0;
}
</style>
