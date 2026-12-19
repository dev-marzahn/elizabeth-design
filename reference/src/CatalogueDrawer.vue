<script setup lang="ts">
import { ref } from "vue";
import CatalogueLinks from "./CatalogueLinks.vue";
import type { CatalogueGroup } from "./entry.ts";
import ShellIcon from "./ShellIcon.vue";

defineProps<{
  groups: readonly CatalogueGroup[];
  currentId: string | undefined;
}>();

const dialog = ref<HTMLDialogElement | null>(null);

function open(): void {
  dialog.value?.showModal();
}

function closeOnLink(event: MouseEvent): void {
  if (event.target instanceof Element && event.target.closest("a")) dialog.value?.close();
}

function closeOnScrim(event: MouseEvent): void {
  if (event.target === dialog.value) dialog.value?.close();
}
</script>

<template>
  <button type="button" class="trigger shell-control shell-button type-label-large" aria-haspopup="dialog" @click="open">
    Components
    <ShellIcon name="expand" />
  </button>
  <dialog ref="dialog" class="drawer" aria-labelledby="drawer-title" @click="closeOnScrim">
    <nav class="sheet" aria-label="Components" @click="closeOnLink">
      <header>
        <h2 id="drawer-title" class="title type-title-large">Components</h2>
        <button type="button" class="shell-control shell-button type-label-large" @click="dialog?.close()">Close</button>
      </header>
      <CatalogueLinks :groups="groups" :current-id="currentId" />
    </nav>
  </dialog>
</template>

<style scoped>
.trigger {
  color: var(--accent-text);
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  overflow-wrap: anywhere;
}

.drawer {
  margin: 0;
  margin-inline-start: auto;
  --offscreen: 100%;
  padding: 0;
  max-block-size: none;
  block-size: 100%;
  inline-size: calc(var(--space-32) * 8);
  max-inline-size: 100%;
  border: none;
  background: var(--bg-alt);
  color: var(--text);
  box-shadow: var(--shadow-elev);
  translate: var(--offscreen) 0;
  transition:
    translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    overlay var(--motion-spatial-default-duration) var(--motion-spatial-default-easing) allow-discrete,
    display var(--motion-spatial-default-duration) var(--motion-spatial-default-easing) allow-discrete;
}

.drawer:dir(rtl) {
  --offscreen: -100%;
}

.drawer[open] {
  translate: 0 0;
}

@starting-style {
  .drawer[open] {
    translate: var(--offscreen) 0;
  }
}

.drawer::backdrop {
  background: var(--scrim);
  opacity: 0;
  transition:
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing),
    overlay var(--motion-effects-default-duration) var(--motion-effects-default-easing) allow-discrete,
    display var(--motion-effects-default-duration) var(--motion-effects-default-easing) allow-discrete;
}

.drawer[open]::backdrop {
  opacity: 1;
}

@starting-style {
  .drawer[open]::backdrop {
    opacity: 0;
  }
}

.sheet {
  display: grid;
  align-content: start;
  gap: var(--space-16);
  padding: var(--space-16);
}

.title {
  margin: 0;
  padding-inline: var(--gutter-list-header);
}
</style>
