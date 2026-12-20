<script setup lang="ts">
import Icon from "./Icon.vue";

withDefaults(defineProps<{ label: string; detail?: string | undefined; tag?: "li" | "button" }>(), { detail: undefined, tag: "li" });
</script>

<template>
  <component :is="tag" :type="tag === 'button' ? 'button' : undefined" class="rp-control rp-menu-row option-row type-label-large">
    <span class="rp-state-layer" />
    <span class="text">
      {{ label }}
      <span v-if="detail" class="detail type-body-small">{{ detail }}</span>
    </span>
    <Icon name="check" size="small" class="check" />
  </component>
</template>

<style scoped>
.option-row {
  padding-block: var(--space-4);
}

.text {
  display: grid;
  flex: 1;
  min-inline-size: 0;
}

.detail {
  color: var(--text-muted);
}

.check {
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.option-row:is([aria-selected="true"], [aria-checked="true"]) > .check {
  opacity: 1;
}
</style>
