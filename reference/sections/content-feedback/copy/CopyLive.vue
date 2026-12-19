<script setup lang="ts">
import { nextTick, provide, ref } from "vue";
import Choice from "../../actions-inputs/choices/Choice.vue";
import { clipboardKey } from "./clipboard.ts";
import CodeBlock from "./CodeBlock.vue";
import CopyValue from "./CopyValue.vue";

const refused = ref(false);
const generation = ref(0);
const copyValue = ref<InstanceType<typeof CopyValue>>();
const codeBlock = ref<InstanceType<typeof CodeBlock>>();

provide(clipboardKey, (text) => {
  if (refused.value) return Promise.reject(new Error("Clipboard refused"));
  return navigator.clipboard.writeText(text);
});

async function replay(): Promise<void> {
  refused.value = false;
  generation.value += 1;
  await nextTick();
  copyValue.value?.showCopied();
  codeBlock.value?.showCopied();
}

defineExpose({ replay });
</script>

<template>
  <div class="copy-live">
    <Choice kind="switch" class="refuse" label="Refuse the clipboard" :value="refused ? 'on' : 'off'" @change="refused = $event" />
    <div class="slot">
      <CopyValue :key="generation" ref="copyValue" />
      <CopyValue copy-failed class="footprint" inert aria-hidden="true" />
    </div>
    <div class="slot">
      <CodeBlock :key="generation" ref="codeBlock" header :sunken="false" />
      <CodeBlock header copy-failed :sunken="false" class="footprint" inert aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped>
.copy-live {
  display: grid;
  gap: var(--space-16);
  min-inline-size: 0;
}

.refuse {
  justify-self: start;
  gap: var(--space-24);
  padding-inline: 0;
}

.slot {
  display: grid;
  align-items: start;
  min-inline-size: 0;
}

.slot > * {
  grid-area: 1 / 1;
}

.footprint {
  visibility: hidden;
}
</style>
