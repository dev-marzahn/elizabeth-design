<script setup lang="ts">
import { onMounted, ref, watch } from "vue";

export type Placement = "center" | "bottom" | "end";

const props = withDefaults(defineProps<{ open: boolean; placement: Placement; labelledby: string; raised?: boolean }>(), { raised: true });
const emit = defineEmits<{ dismiss: [] }>();
const dialog = ref<HTMLDialogElement | null>(null);
const openings = ref(0);

function sync(isOpen: boolean): void {
  const element = dialog.value;
  if (!element || element.open === isOpen) return;
  if (isOpen) element.showModal();
  else element.close();
}

function dismissOnScrim(event: MouseEvent): void {
  if (event.target === dialog.value) emit("dismiss");
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) openings.value += 1;
  },
);
watch(() => props.open, sync, { flush: "post" });
onMounted(() => sync(props.open));
</script>

<template>
  <dialog
    ref="dialog"
    class="lo-overlay lo-frame"
    :class="[placement, { 'lo-sheet': placement === 'bottom', 'lo-drawer': placement === 'end', 'lo-raised': raised }]"
    :aria-labelledby="labelledby"
    @close="emit('dismiss')"
    @click="dismissOnScrim"
  >
    <slot :key="openings" />
  </dialog>
</template>

<style scoped>
.lo-overlay {
  padding: 0;
  border: none;
  color: var(--text);
  text-align: start;
  transition:
    scale var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing),
    overlay var(--motion-spatial-default-duration) var(--motion-spatial-default-easing) allow-discrete,
    display var(--motion-spatial-default-duration) var(--motion-spatial-default-easing) allow-discrete;
}

.center {
  inline-size: fit-content;
  max-inline-size: calc(100% - var(--space-32));
  border-radius: var(--radius-brand-lg);
  opacity: 0;
  scale: var(--overlay-from-scale);
}

.center[open] {
  opacity: 1;
  scale: 1;
}

@starting-style {
  .center[open] {
    opacity: 0;
    scale: var(--overlay-from-scale);
  }
}

.bottom {
  margin-block-end: 0;
  inline-size: 100%;
  max-inline-size: min(100%, var(--lo-stage-sheet-max-inline));
  translate: 0 100%;
}

.end {
  --offscreen: 100%;
  margin-block: 0;
  margin-inline-end: 0;
  block-size: 100%;
  max-block-size: none;
  inline-size: var(--lo-stage-drawer-inline);
  max-inline-size: 100%;
  translate: var(--offscreen) 0;
}

.end:dir(rtl) {
  --offscreen: -100%;
}

.bottom[open],
.end[open] {
  translate: 0 0;
}

@starting-style {
  .bottom[open] {
    translate: 0 100%;
  }

  .end[open] {
    translate: var(--offscreen) 0;
  }
}

.lo-overlay::backdrop {
  background: var(--scrim);
  opacity: 0;
  transition:
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing),
    overlay var(--motion-effects-default-duration) var(--motion-effects-default-easing) allow-discrete,
    display var(--motion-effects-default-duration) var(--motion-effects-default-easing) allow-discrete;
}

.lo-overlay[open]::backdrop {
  opacity: 1;
}

@starting-style {
  .lo-overlay[open]::backdrop {
    opacity: 0;
  }
}
</style>
