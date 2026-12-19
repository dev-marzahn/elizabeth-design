<template>
  <p class="running type-body-medium">
    <span class="slot" aria-hidden="true"><span class="dot" /></span>
    <span><span class="verb">Syncing</span> 12 of 40 films</span>
  </p>
</template>

<style scoped>
.running {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  margin: 0;
  color: var(--text-muted);
}

.slot {
  display: grid;
  flex: none;
  place-items: center;
  inline-size: var(--space-14);
  block-size: var(--space-14);
  border-radius: var(--radius-pill);
  background-color: var(--accent-soft);
}

.dot {
  inline-size: var(--space-8);
  block-size: var(--space-8);
  border-radius: var(--radius-pill);
  background-color: var(--accent-text);
}

.verb {
  color: var(--accent-text);
}
</style>
