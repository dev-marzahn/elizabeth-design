<script setup lang="ts">
import { computed, nextTick, ref, useId, type PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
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
const optionId = (index: number) => `${listId}-${index}`;
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const list = ref<HTMLElement | null>(null);
const open = ref(false);
const above = ref(false);
const active = ref(0);

const pickable = computed(() => !props.loading && props.options.length > 0);
const shown = computed(() => {
  if (props.loading) return "Loading options";
  if (!pickable.value) return "Nothing to choose yet";
  return chosen.value ?? props.placeholder;
});

async function show(): Promise<void> {
  if (!pickable.value || open.value) return;
  active.value = Math.max(0, props.options.indexOf(chosen.value ?? ""));
  open.value = true;
  await nextTick();
  if (!list.value || !trigger.value) return;
  const anchor = trigger.value.getBoundingClientRect();
  above.value = anchor.bottom + list.value.offsetHeight > innerHeight && anchor.top > list.value.offsetHeight;
  list.value.focus();
}

function hide(returnFocus: boolean): void {
  open.value = false;
  if (returnFocus) trigger.value?.focus();
}

function choose(index: number): void {
  chosen.value = props.options[index];
  hide(true);
}

function triggerKey(event: KeyboardEvent): void {
  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  void show();
}

function listKey(event: KeyboardEvent): void {
  const last = props.options.length - 1;
  const moves: Record<string, () => void> = {
    ArrowDown: () => (active.value = Math.min(last, active.value + 1)),
    ArrowUp: () => (active.value = Math.max(0, active.value - 1)),
    Home: () => (active.value = 0),
    End: () => (active.value = last),
    Enter: () => choose(active.value),
    " ": () => choose(active.value),
    Escape: () => hide(true),
  };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  move();
}

function leave(event: FocusEvent): void {
  if (!(event.relatedTarget instanceof Node && root.value?.contains(event.relatedTarget))) hide(false);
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
      @click="open ? hide(true) : show()"
      @keydown="triggerKey"
    >
      <span class="value rp-field-value" :class="{ 'rp-field-placeholder': pickable && !chosen }">{{ shown }}</span>
      <Transition name="rp-fade">
        <span v-if="invalid" class="invalid-mark"><Icon name="error" size="small" /></span>
      </Transition>
      <ProgressArc v-if="loading" />
      <Icon v-else name="expand" size="small" />
    </button>
    <Transition name="rp-overlay">
      <ul
        v-if="open"
        :id="listId"
        ref="list"
        class="list"
        :class="{ above }"
        role="listbox"
        tabindex="-1"
        :aria-activedescendant="optionId(active)"
        @keydown="listKey"
      >
        <li
          v-for="(option, index) in options"
          :id="optionId(index)"
          :key="option"
          class="option type-body-large"
          :class="{ active: index === active }"
          role="option"
          :aria-selected="option === chosen"
          @click="choose(index)"
          @pointermove="active = index"
        >
          <span class="rp-state-layer" />
          {{ option }}
          <Icon v-if="option === chosen" name="check" size="small" />
        </li>
      </ul>
    </Transition>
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

.list {
  position: absolute;
  z-index: 1;
  inset-block-start: calc(100% + var(--space-4));
  inset-inline: 0;
  display: grid;
  margin: 0;
  padding: var(--space-4);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background-color: var(--surface);
  box-shadow: var(--shadow-elev);
  list-style: none;
  outline: none;
  transform-origin: top center;
}

.list.above {
  inset-block: auto calc(100% + var(--space-4));
  transform-origin: bottom center;
}

.option {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border-radius: var(--radius-brand);
  color: var(--text);
  cursor: pointer;
  transition: background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.option[aria-selected="true"] {
  background-color: var(--accent-soft);
  color: var(--accent-text);
}

.option.active > .rp-state-layer {
  opacity: var(--state-layer-hover);
}

.option:active > .rp-state-layer {
  opacity: var(--state-layer-pressed);
}
</style>
