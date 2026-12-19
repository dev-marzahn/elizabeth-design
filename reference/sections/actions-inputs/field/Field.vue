<script setup lang="ts">
import { computed, useId, type PropType } from "vue";
import Icon from "../../../parts/Icon.vue";

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String as PropType<string | undefined>, default: undefined },
  error: { type: String as PropType<string | undefined>, default: undefined },
});

const controlId = useId();
const hintId = useId();
const errorId = useId();
const describedBy = computed(() => [props.error && errorId, props.hint && hintId].filter(Boolean).join(" ") || undefined);
</script>

<template>
  <div class="ai-field">
    <label :for="controlId" class="label type-label-medium">{{ label }}</label>
    <p v-if="hint" :id="hintId" class="hint type-body-small">{{ hint }}</p>
    <slot :id="controlId" :described-by="describedBy" :invalid="Boolean(error)" />
    <Transition name="rp-reveal">
      <div v-if="error" class="rp-reveal fast">
        <div>
          <p :id="errorId" class="error type-body-small">
            <Icon name="error" size="inline" />
            {{ error }}
          </p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.ai-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-inline-size: 0;
  text-align: start;
}

.label {
  color: var(--text);
}

.hint,
.error {
  margin: 0;
}

.label,
.hint {
  margin-block-end: var(--space-4);
}

.hint {
  color: var(--text-subtle);
}

.error {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding-block-start: var(--space-4);
  color: var(--danger-text);
}
</style>
