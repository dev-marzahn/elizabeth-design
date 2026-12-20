<script setup lang="ts">
import type { PropType } from "vue";
import AddButton from "../../../parts/AddButton.vue";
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
      <AddButton class="add" v-bind="controlState(state)" @press="emit('act')">Add folder</AddButton>
    </template>
    <template v-else-if="kind === 'filtered'">
      <Icon name="filter" size="default" class="mark" />
      <h3 class="heading type-title-medium">No matching films</h3>
      <p class="next cf-muted type-body-medium">Nothing in your library matches 8K.</p>
      <Button tone="tonal" icon="close" class="act" v-bind="controlState(state)" @press="emit('act')">Clear filter</Button>
    </template>
    <template v-else>
      <Icon name="error" size="default" class="mark failed-mark" />
      <h3 class="heading type-title-medium">Couldn’t load films</h3>
      <p class="next cf-muted type-body-medium">The server didn’t answer.</p>
      <Button tone="tonal" icon="retry" class="act" v-bind="controlState(state)" @press="emit('act')">Retry</Button>
    </template>
  </div>
</template>

<style scoped>
.empty-state {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: var(--space-8);
  padding: var(--space-24) var(--space-16);
  text-align: center;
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

.add,
.act {
  margin-block-start: var(--space-8);
}
</style>
