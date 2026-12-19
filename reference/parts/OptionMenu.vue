<script setup lang="ts">
import { nextTick, ref, watch, type PropType } from "vue";
import Icon from "./Icon.vue";

const props = defineProps({
  id: { type: String, required: true },
  options: { type: Array as PropType<readonly string[]>, required: true },
  anchor: { type: Object as PropType<HTMLElement | null>, default: null },
});
const chosen = defineModel<string | undefined>("chosen");
const open = defineModel<boolean>("open", { required: true });
const emit = defineEmits<{ settle: [] }>();

const list = ref<HTMLElement | null>(null);
const above = ref(false);
const active = ref(0);
const optionId = (index: number) => `${props.id}-${index}`;

watch(open, async (isOpen) => {
  if (!isOpen) return;
  active.value = Math.max(0, props.options.indexOf(chosen.value ?? ""));
  await nextTick();
  if (!list.value) return;
  const anchor = (props.anchor ?? list.value.parentElement)?.getBoundingClientRect();
  above.value = !!anchor && anchor.bottom + list.value.offsetHeight > innerHeight && anchor.top > list.value.offsetHeight;
  list.value.focus();
});

function settle(): void {
  open.value = false;
  emit("settle");
}

function choose(index: number): void {
  const option = props.options[index];
  if (option === undefined) return;
  chosen.value = option;
  settle();
}

function key(event: KeyboardEvent): void {
  const last = props.options.length - 1;
  const moves: Record<string, () => void> = {
    ArrowDown: () => (active.value = Math.min(last, active.value + 1)),
    ArrowUp: () => (active.value = Math.max(0, active.value - 1)),
    Home: () => (active.value = 0),
    End: () => (active.value = last),
    Enter: () => choose(active.value),
    " ": () => choose(active.value),
    Escape: settle,
  };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  move();
}
</script>

<template>
  <Transition name="rp-overlay">
    <ul
      v-if="open"
      :id="id"
      ref="list"
      class="rp-option-menu"
      :class="{ above }"
      role="listbox"
      tabindex="-1"
      :aria-activedescendant="optionId(active)"
      @keydown="key"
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
</template>

<style scoped>
.rp-option-menu {
  position: absolute;
  z-index: 1;
  inset-block-start: calc(100% + var(--space-4));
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

.rp-option-menu.above {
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
  border-radius: var(--radius-medium);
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
