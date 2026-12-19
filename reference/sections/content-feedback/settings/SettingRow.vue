<script setup lang="ts">
import { computed, type ButtonHTMLAttributes, type PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import { useMenuTrigger } from "../../../parts/menuTrigger.ts";
import OptionMenu from "../../../parts/OptionMenu.vue";
import { hasFlag, interactionFlags, type PressableState } from "../../../parts/states.ts";
import SwitchMark from "../../../parts/SwitchMark.vue";
import "./setting-row.css";

const props = defineProps({
  kind: { type: String as PropType<"chevron" | "dropdown" | "switch">, required: true },
  title: { type: String, required: true },
  explanation: { type: String, required: true },
  options: { type: Array as PropType<readonly string[]>, default: () => [] },
  state: { type: String as PropType<PressableState>, default: "Rest" },
  stacked: { type: Boolean, default: false },
});
const on = defineModel<boolean>("on", { default: false });
const choice = defineModel<string>("choice", { default: "" });

const { menuId, open: menuOpen, holder, triggerAttributes, toggle, openByKey, closeWhenFocusLeaves, returnFocus } = useMenuTrigger();

const roleSemantics = computed((): ButtonHTMLAttributes => {
  if (props.kind === "switch") return { role: "switch", "aria-checked": on.value };
  if (props.kind === "dropdown") return triggerAttributes.value;
  return {};
});

function press(): void {
  if (props.kind === "switch") on.value = !on.value;
  if (props.kind === "dropdown") toggle();
}

function rowKey(event: KeyboardEvent): void {
  if (props.kind === "dropdown") openByKey(event);
}
</script>

<template>
  <div ref="holder" class="setting" @focusout="closeWhenFocusLeaves">
    <button
      type="button"
      class="row cf-setting-row rp-control rp-bare"
      :class="[interactionFlags(state), { stacked }]"
      :disabled="hasFlag(state, 'is-disabled')"
      v-bind="roleSemantics"
      @click="press"
      @keydown="rowKey"
    >
      <span class="rp-state-layer" />
      <span class="cf-setting-copy">
        <span class="type-title-medium">{{ title }}</span>
        <span class="cf-setting-explanation type-body-medium">{{ explanation }}</span>
      </span>
      <span class="cf-setting-trailing">
        <Icon size="inline" v-if="kind === 'chevron'" name="chevron" class="cf-muted" />
        <span v-else-if="kind === 'dropdown'" class="cf-setting-dropdown cf-muted">
          <span class="type-label-large">{{ choice }}</span>
          <Icon size="inline" name="expand" class="turn" :class="{ open: menuOpen }" />
        </span>
        <SwitchMark v-else :on="on" />
      </span>
    </button>
    <OptionMenu
      v-if="kind === 'dropdown'"
      :id="menuId"
      v-model:chosen="choice"
      v-model:open="menuOpen"
      class="menu"
      :options="options"
      :anchor="holder"
      align="end"
      @settle="returnFocus"
    />
  </div>
</template>

<style scoped>
.setting {
  position: relative;
  display: grid;
}

.turn {
  transition: rotate var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.turn.open {
  rotate: 0.5turn;
}

.menu {
  min-inline-size: calc(var(--space-32) * 6);
}
</style>
