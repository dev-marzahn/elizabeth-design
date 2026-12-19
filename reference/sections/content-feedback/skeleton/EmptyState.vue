<script setup lang="ts">
import type { PropType } from "vue";
import Button from "../../../parts/Button.vue";
import Icon from "../../../parts/Icon.vue";
import { controlState, type PressableState } from "../../../parts/states.ts";

defineProps({
  kind: { type: String as PropType<"empty" | "filtered" | "failed">, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ act: [] }>();
</script>

<template>
  <div class="empty-state" :class="kind">
    <template v-if="kind === 'empty'">
      <Icon name="inbox" size="default" class="mark" />
      <h3 class="heading type-title-medium">No films yet</h3>
      <p class="next cf-muted type-body-medium">Add a folder to start your library.</p>
      <Button tone="ghost" icon="folder" v-bind="controlState(state)" @press="emit('act')">Add folder</Button>
    </template>
    <template v-else-if="kind === 'filtered'">
      <p class="next cf-muted type-body-medium">No films match 8K.</p>
      <Button tone="ghost" icon="close" v-bind="controlState(state)" @press="emit('act')">Clear</Button>
    </template>
    <template v-else>
      <Icon name="error" size="default" class="mark failed-mark" />
      <h3 class="heading type-title-medium">Couldn’t load films</h3>
      <p class="next cf-muted type-body-medium">The server didn’t answer.</p>
      <Button tone="ghost" icon="retry" v-bind="controlState(state)" @press="emit('act')">Retry</Button>
    </template>
  </div>
</template>

<style scoped>
.empty-state {
  display: grid;
  justify-items: center;
  gap: var(--space-8);
  padding: var(--space-24) var(--space-16);
  text-align: center;
}

.filtered {
  justify-items: start;
  padding: var(--space-8) 0;
  text-align: start;
}

.mark {
  color: var(--text-muted);
}

.failed-mark {
  color: var(--danger-text);
}

.heading,
.next {
  margin: 0;
}
</style>
