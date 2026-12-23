<script setup lang="ts">
import Button from "../../../parts/Button.vue";
import OptionRow from "../../../parts/OptionRow.vue";
import ProgressArc from "../../../parts/ProgressArc.vue";
import Reveal from "../../../parts/Reveal.vue";
import SearchInput from "../../../parts/SearchInput.vue";
import type { Scope } from "../../../parts/search.ts";
import OverlayBody from "../dialog/OverlayBody.vue";
import ListGroup from "../lists/ListGroup.vue";
import type { ChoiceGroup, ChoiceStatus } from "./choices.ts";

withDefaults(
  defineProps<{
    titleId: string;
    title: string;
    groups: readonly ChoiceGroup[];
    current: string;
    status?: ChoiceStatus;
    scope?: Scope | null;
    frozenAt?: number | undefined;
  }>(),
  { status: "choices", scope: null, frozenAt: undefined },
);
defineEmits<{ pick: [key: string]; retry: []; cancel: [] }>();
const query = defineModel<string>("query", { default: "" });
</script>

<template>
  <OverlayBody :title-id="titleId" :title="title" handle :frozen-at="frozenAt">
    <template v-if="scope" #toolbar>
      <SearchInput v-model="query" class="bleed" :scope="scope" />
    </template>
    <p v-if="status === 'loading'" class="in-place type-body-medium" role="status"><ProgressArc /> Loading choices</p>
    <div v-else-if="status === 'failed'" class="in-place" role="status">
      <p class="type-body-medium">Couldn’t load the choices.</p>
      <Button tone="tonal" icon="retry" @press="$emit('retry')">Retry</Button>
    </div>
    <div v-else class="results">
      <Reveal class="fast" :open="status === 'empty'">
        <p class="in-place type-body-medium" role="status">Nothing matches “{{ query }}”.</p>
      </Reveal>
      <div class="bleed" role="radiogroup" :aria-labelledby="titleId">
        <TransitionGroup name="rp-reveal">
          <div v-for="group in groups" :key="group.label ?? 'all'" class="rp-reveal fast">
            <div>
              <ListGroup class="group" :label="group.label">
                <li v-for="choice in group.choices" :key="choice.key" class="rp-reveal fast">
                  <div>
                    <OptionRow
                      tag="button"
                      class="choice"
                      :label="choice.label"
                      :detail="choice.detail"
                      role="radio"
                      :aria-checked="choice.key === current"
                      @click="$emit('pick', choice.key)"
                    />
                  </div>
                </li>
              </ListGroup>
            </div>
          </div>
        </TransitionGroup>
      </div>
    </div>
    <template #actions>
      <Button tone="text" @press="$emit('cancel')">Cancel</Button>
    </template>
  </OverlayBody>
</template>

<style scoped>
.bleed {
  margin-inline: calc(var(--space-12) * -1);
}

.results {
  overflow-y: clip;
  overflow-clip-margin: var(--ring-room);
}

.group {
  padding-block-end: var(--space-8);
}

.choice {
  inline-size: 100%;
}

.in-place {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
  margin: 0;
  padding-block: var(--space-12);
  color: var(--text-muted);
}

.in-place > p {
  margin: 0;
}
</style>
