<script setup lang="ts">
import { computed, type PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import { useMenuTrigger } from "../../../parts/menuTrigger.ts";
import OptionMenu from "../../../parts/OptionMenu.vue";
import type { Look } from "../../../parts/states.ts";
import ProgressArc from "../../../parts/ProgressArc.vue";

const props = defineProps({
  options: { type: Array as PropType<readonly string[]>, required: true },
  placeholder: { type: String, required: true },
  loading: Boolean,
  id: { type: String as PropType<string | undefined>, default: undefined },
  describedBy: { type: String as PropType<string | undefined>, default: undefined },
  invalid: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const chosen = defineModel<string | undefined>();

const pickable = computed(() => !props.loading && props.options.length > 0);
const empty = computed(() => chosen.value === undefined);
const awaitingPick = computed(() => pickable.value && empty.value);
const { menuId, open, holder, triggerAttributes, toggle, openByKey, closeWhenFocusLeaves, returnFocus } = useMenuTrigger(() => pickable.value);
const shown = computed(() => {
  if (props.loading) return "Loading options";
  if (!pickable.value) return "Nothing to choose yet";
  return empty.value ? props.placeholder : chosen.value;
});
</script>

<template>
  <div ref="holder" class="ai-select" @focusout="closeWhenFocusLeaves">
    <button
      :id="id"
      type="button"
      class="rp-control rp-field-box trigger type-body-large"
      :class="[look, { unset: empty || !pickable }]"
      :data-empty="awaitingPick || undefined"
      v-bind="triggerAttributes"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :aria-disabled="!pickable || undefined"
      :aria-busy="loading || undefined"
      :disabled="disabled"
      @click="toggle"
      @keydown="openByKey"
    >
      <span class="value ai-field-value" :class="{ 'ai-field-placeholder': awaitingPick }">{{ shown }}</span>
      <Transition name="rp-fade">
        <span v-if="invalid" class="invalid-mark"><Icon name="error" size="small" /></span>
      </Transition>
      <ProgressArc v-if="loading" />
      <Icon v-else name="expand" size="small" />
    </button>
    <OptionMenu
      :id="menuId"
      v-model:chosen="chosen"
      v-model:open="open"
      class="menu"
      :options="options"
      :anchor="holder"
      @settle="returnFocus"
    />
  </div>
</template>

<style scoped>
.ai-select {
  position: relative;
  display: grid;
}

.trigger {
  justify-content: space-between;
  color: var(--text);
  text-align: start;
  cursor: pointer;
}

.trigger.unset .value {
  color: var(--text-subtle);
}

.trigger[aria-disabled="true"] {
  cursor: default;
}

.value {
  flex: 1 1 auto;
}

.invalid-mark {
  display: grid;
  color: var(--danger-text);
}

.menu {
  inset-inline: 0;
}
</style>
