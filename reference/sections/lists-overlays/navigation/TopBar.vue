<script setup lang="ts">
import Icon from "../../../parts/Icon.vue";
import IconButton from "../../../parts/IconButton.vue";

withDefaults(defineProps<{ title: string; trail?: string | null }>(), { trail: null });
</script>

<template>
  <header class="top-bar">
    <slot name="leading" />
    <nav v-if="trail" class="crumbs type-title-medium" aria-label="Breadcrumb">
      <a href="#" class="rp-control rp-reach crumb" @click.prevent>{{ trail }}</a>
      <Icon name="chevron" size="small" class="separator" />
      <span aria-current="page">{{ title }}</span>
    </nav>
    <div v-else class="titles">
      <Transition name="lo-title">
        <h4 :key="title" class="title type-title-large">{{ title }}</h4>
      </Transition>
    </div>
    <div class="actions">
      <IconButton icon="search" label="Search" />
      <IconButton icon="more" label="More" />
    </div>
  </header>
</template>

<style scoped>
.top-bar {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  padding-block: var(--space-8);
  padding-inline: var(--space-16) var(--space-8);
  border-block-end: var(--hairline) solid var(--border);
  background: var(--surface);
  color: var(--text);
}

.titles {
  display: grid;
  flex: 1;
  min-inline-size: 0;
}

.title {
  grid-area: 1 / 1;
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.crumbs {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space-4);
  min-inline-size: 0;
  white-space: nowrap;
}

.crumb {
  --control-visual: var(--type-title-medium-line-height);
  --control-inline: var(--target);
  min-inline-size: var(--control-inline);
  color: var(--text-muted);
  text-decoration: none;
}

.separator {
  color: var(--text-subtle);
}

.actions {
  display: flex;
  gap: calc(max(var(--target), var(--control-s)) - var(--control-s));
}

.lo-title-enter-active {
  transition: opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing) var(--motion-effects-fast-duration);
}

.lo-title-leave-active {
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.lo-title-enter-from,
.lo-title-leave-to {
  opacity: 0;
}
</style>
