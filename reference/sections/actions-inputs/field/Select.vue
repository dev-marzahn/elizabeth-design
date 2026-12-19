<script setup lang="ts">
import { computed, ref, useId, type PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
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

const listId = useId();
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const open = ref(false);

const pickable = computed(() => !props.loading && props.options.length > 0);
const shown = computed(() => {
  if (props.loading) return "Loading options";
  if (!pickable.value) return "Nothing to choose yet";
  return chosen.value ?? props.placeholder;
});

function toggle(): void {
  if (open.value) {
    open.value = false;
    trigger.value?.focus();
    return;
  }
  open.value = pickable.value;
}

function triggerKey(event: KeyboardEvent): void {
  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  open.value = pickable.value;
}

function leave(event: FocusEvent): void {
  if (!(event.relatedTarget instanceof Node && root.value?.contains(event.relatedTarget))) open.value = false;
}
</script>

<template>
  <div ref="root" class="ai-select" @focusout="leave">
    <button
      :id="id"
      ref="trigger"
      type="button"
      class="rp-control rp-field-box trigger type-body-large"
      :class="[look, { unset: !chosen || !pickable }]"
      :data-empty="(pickable && !chosen) || undefined"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="listId"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :aria-disabled="!pickable || undefined"
      :aria-busy="loading || undefined"
      :disabled="disabled"
      @click="toggle"
      @keydown="triggerKey"
    >
      <span class="value rp-field-value" :class="{ 'rp-field-placeholder': pickable && !chosen }">{{ shown }}</span>
      <Transition name="rp-fade">
        <span v-if="invalid" class="invalid-mark"><Icon name="error" size="small" /></span>
      </Transition>
      <ProgressArc v-if="loading" />
      <Icon v-else name="expand" size="small" />
    </button>
    <OptionMenu
      :id="listId"
      v-model:chosen="chosen"
      v-model:open="open"
      class="menu"
      :options="options"
      :anchor="trigger"
      @settle="trigger?.focus()"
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
