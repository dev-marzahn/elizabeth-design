<script setup lang="ts">
import Icon, { type IconName } from "./Icon.vue";

withDefaults(defineProps<{ icon: IconName; label: string; pressed?: boolean | null }>(), { pressed: null });
</script>

<template>
  <button type="button" class="lo-control shared-fills icon-button" :aria-label="label" :aria-pressed="pressed ?? undefined">
    <Icon :name="icon" :filled="pressed === true" />
  </button>
</template>

<style scoped>
.icon-button {
  display: grid;
  place-items: center;
  inline-size: var(--target);
  block-size: var(--target);
  border: none;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-muted);
}
</style>
