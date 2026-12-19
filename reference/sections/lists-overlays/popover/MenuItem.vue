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
    class="rp-control rp-menu-row menu-item type-label-large"
    :class="[flags, { danger }]"
    :role="checkable ? 'menuitemcheckbox' : 'menuitem'"
    :aria-checked="checkable ? checked === true : undefined"
    tabindex="-1"
    @click="$emit('pick')"
  >
    <span class="rp-state-layer" />
    <Icon :name="icon" />
    <span class="label">{{ label }}</span>
    <Icon v-if="checkable" name="check" size="small" class="check" :class="{ on: checked }" />
  </button>
</template>

<style scoped>
.menu-item {
  inline-size: 100%;
}

.danger {
  color: var(--danger-text);
}

.label {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.check {
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.check.on {
  opacity: 1;
}
</style>
