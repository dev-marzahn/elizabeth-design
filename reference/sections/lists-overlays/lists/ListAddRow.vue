<script setup lang="ts">
import Icon from "../../../parts/Icon.vue";
import type { InteractionFlag } from "../../../parts/states.ts";

withDefaults(defineProps<{ verb: string; flags?: readonly InteractionFlag[] }>(), { flags: () => [] });
defineEmits<{ add: [] }>();
</script>

<template>
  <button type="button" class="rp-control rp-fills add-row type-title-medium" :class="flags" @click="$emit('add')">
    <Icon name="plus" />
    {{ verb }}
  </button>
</template>

<style scoped>
.add-row {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  inline-size: 100%;
  min-block-size: var(--list-row);
  padding-inline: var(--space-12);
  border: var(--hairline) dashed var(--border-strong);
  border-radius: var(--radius-brand);
  background: transparent;
  color: var(--accent-text);
  text-align: start;
}
</style>
