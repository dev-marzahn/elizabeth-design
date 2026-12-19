<script setup lang="ts">
import { computed } from "vue";
import Icon from "../../../parts/Icon.vue";
import type { IconName } from "../../../parts/icons.ts";
import type { InteractionFlag } from "../../../parts/states.ts";

const props = withDefaults(defineProps<{ icon: IconName; label: string; checked?: boolean | null; danger?: boolean; flags?: readonly InteractionFlag[] }>(), {
  checked: null,
  danger: false,
  flags: () => [],
});
defineEmits<{ pick: [] }>();
const checkable = computed(() => props.checked !== null);
</script>

<template>
  <button
    type="button"
    class="rp-control rp-fills menu-item type-label-large"
    :class="[flags, { danger }]"
    :role="checkable ? 'menuitemcheckbox' : 'menuitem'"
    :aria-checked="checkable ? checked === true : undefined"
    tabindex="-1"
    @click="$emit('pick')"
  >
    <Icon :name="icon" />
    <span class="label">{{ label }}</span>
    <Icon v-if="checkable" name="check" class="check" :class="{ on: checked }" />
  </button>
</template>

<style scoped>
.menu-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-12);
  inline-size: 100%;
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border: none;
  border-radius: var(--radius-brand);
  background: transparent;
  color: var(--text);
  text-align: start;
}

.danger {
  color: var(--danger-text);
}

.label {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.check {
  color: var(--accent-text);
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.check.on {
  opacity: 1;
}
</style>
