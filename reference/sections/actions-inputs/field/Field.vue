<script setup lang="ts">
import { computed, useId, type PropType } from "vue";
import Icon from "../../../parts/Icon.vue";

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String as PropType<string | undefined>, default: undefined },
  error: { type: String as PropType<string | undefined>, default: undefined },
});

const controlId = useId();
const supportId = useId();
const support = computed(() => props.error ?? props.hint);
</script>

<template>
  <div class="ai-field" :class="{ invalid: error }">
    <label :for="controlId" class="label type-label-medium">{{ label }}</label>
    <slot :id="controlId" :described-by="support && supportId" :invalid="Boolean(error)" />
    <Transition name="rp-reveal">
      <div v-if="support" class="rp-reveal fast">
        <div>
          <Transition name="rp-fade" mode="out-in">
            <p v-if="error" :id="supportId" key="error" class="support error type-body-small">
              <Icon name="error" size="inline" />
              {{ error }}
            </p>
            <p v-else :id="supportId" key="hint" class="support type-body-small">{{ hint }}</p>
          </Transition>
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
  margin-block-end: var(--space-4);
  color: var(--text);
  transition: color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.invalid .label {
  color: var(--danger-text);
}

.ai-field:has(:disabled, .is-disabled) :is(.label, .support) {
  opacity: var(--disabled-alpha);
}

.support {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin: 0;
  padding-block-start: var(--space-4);
  padding-inline: var(--space-12);
  color: var(--text-subtle);
}

.error {
  color: var(--danger-text);
}
</style>
