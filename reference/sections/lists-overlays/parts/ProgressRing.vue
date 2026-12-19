<template>
  <span class="progress-ring" aria-hidden="true" />
</template>

<style scoped>
.progress-ring {
  inline-size: var(--icon-inline);
  block-size: var(--icon-inline);
  border: var(--focus-width) solid currentColor;
  border-inline-end-color: transparent;
  border-radius: var(--radius-pill);
}
</style>
