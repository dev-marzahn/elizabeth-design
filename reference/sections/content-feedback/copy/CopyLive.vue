<script setup lang="ts">
import { ref } from "vue";
import CodeBlock from "./CodeBlock.vue";
import CopyValue from "./CopyValue.vue";

const copyValue = ref<InstanceType<typeof CopyValue>>();

defineExpose({ replay: () => copyValue.value?.showCopied() });
</script>

<template>
  <div class="copy-live">
    <CopyValue ref="copyValue" />
    <CodeBlock header :sunken="false" />
  </div>
</template>

<style scoped>
.copy-live {
  display: grid;
  gap: var(--space-16);
  min-inline-size: 0;
}
</style>
