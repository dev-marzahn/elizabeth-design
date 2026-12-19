<script setup lang="ts">
import Avatar from "../../../parts/Avatar.vue";
import BackButton from "../../../parts/BackButton.vue";
import Button from "../../../parts/Button.vue";
import Icon from "../../../parts/Icon.vue";
import IconButton from "../../../parts/IconButton.vue";
import type { WorkbenchItem } from "./items.ts";

defineProps<{ item: WorkbenchItem | null; narrow: boolean }>();
defineEmits<{ back: [] }>();
</script>

<template>
  <div class="detail" :class="{ empty: !item }">
    <BackButton v-if="narrow" class="back" destination="Sources" @click="$emit('back')" />
    <template v-if="item">
      <header class="header">
        <Avatar shape="tile" :initial="item.name.charAt(0)" />
        <div class="identity">
          <h4 class="name type-headline-small">{{ item.name }}</h4>
          <p class="meta type-body-medium">{{ item.meta }}</p>
        </div>
        <IconButton v-if="narrow" icon="edit" label="Edit" />
        <Button v-else tone="outlined">Edit</Button>
      </header>
      <p class="body type-body-large">{{ item.body }}</p>
    </template>
    <div v-else class="overview">
      <Icon name="folder" class="mark" />
      <h4 class="heading type-title-medium">Pick a source</h4>
      <p class="hint type-body-medium">Its details open here.</p>
    </div>
  </div>
</template>

<style scoped>
.detail {
  display: grid;
  align-content: start;
  overflow: auto;
  gap: var(--space-16);
  padding: var(--gutter-detail);
}

.back {
  justify-self: start;
}

.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-16);
}

.identity {
  flex: 1 1 min-content;
  min-inline-size: 0;
  overflow-wrap: break-word;
}

.name {
  margin: 0;
  font-family: var(--font-display);
}

.meta,
.hint {
  margin: 0;
  color: var(--text-muted);
}

.body {
  margin: 0;
  font-family: var(--font-display);
}

.detail.empty {
  align-content: center;
}

.overview {
  display: grid;
  justify-items: center;
  gap: var(--space-8);
  text-align: center;
}

.mark {
  color: var(--text-muted);
}

.heading {
  margin: 0;
  color: var(--text);
}
</style>
