<script setup lang="ts">
import { computed, type PropType } from "vue";
import StatusDot from "./StatusDot.vue";
import { statusTone, type Status } from "./statuses.ts";

const props = defineProps({ status: { type: String as PropType<Status>, required: true } });
const tone = computed(() => statusTone[props.status]);
</script>

<template>
  <span class="status" :class="tone === 'unconfigured' ? 'unconfigured' : `rp-tone-${tone}`">
    <StatusDot :hollow="tone === 'unconfigured'" />
    <span class="word type-label-large">{{ status }}</span>
  </span>
</template>

<style scoped>
.status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-6);
}

.word {
  color: var(--tone-text);
  transition: color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.unconfigured .word {
  color: var(--text-muted);
}
</style>
