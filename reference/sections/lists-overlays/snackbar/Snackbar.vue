<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import Button from "../../../parts/Button.vue";
import IconButton from "../../../parts/IconButton.vue";
import { plainDuration } from "../../../parts/motion.ts";
import type { Look } from "../../../parts/states.ts";

const props = withDefaults(defineProps<{ message: string; action?: string | null; look?: Look | undefined; timed?: boolean }>(), {
  action: null,
  look: undefined,
  timed: true,
});
const emit = defineEmits<{ act: []; dismiss: [] }>();
const hovered = ref(false);
const focused = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function stopTimer(): void {
  clearTimeout(timer);
  timer = undefined;
}

function restartTimer(): void {
  stopTimer();
  if (props.timed && props.action === null && !hovered.value && !focused.value) {
    timer = setTimeout(() => emit("dismiss"), plainDuration("snackbar-timeout"));
  }
}

function dismissOnEscape(event: KeyboardEvent): void {
  if (event.key === "Escape") emit("dismiss");
}

function leaveFocus(event: FocusEvent): void {
  const target = event.currentTarget;
  if (target instanceof Node && event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
  focused.value = false;
}

watch([hovered, focused, () => props.action, () => props.timed], restartTimer);
onMounted(restartTimer);
onBeforeUnmount(stopTimer);
</script>

<template>
  <div
    class="snackbar"
    @keydown="dismissOnEscape"
    @pointerenter="hovered = true"
    @pointerleave="hovered = false"
    @focusin="focused = true"
    @focusout="leaveFocus"
  >
    <p class="message type-body-medium">{{ message }}</p>
    <Button v-if="action" tone="text" class="on-inverse action" :look="look" @press="emit('act')">{{ action }}</Button>
    <IconButton class="on-inverse dismiss" icon="close" label="Dismiss" :look="action ? undefined : look" @click="emit('dismiss')" />
  </div>
</template>

<style scoped>
.snackbar {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding-block: var(--space-4);
  padding-inline: var(--space-16) var(--space-4);
  border-radius: var(--radius-brand);
  background: var(--inverse);
  color: var(--inverse-fg);
  box-shadow: var(--shadow-elev);
  text-align: start;
}

.message {
  flex: 1;
  margin: 0;
}

.snackbar > .action {
  color: var(--inverse-accent);
}

.snackbar > .dismiss {
  color: var(--inverse-fg);
}
</style>

