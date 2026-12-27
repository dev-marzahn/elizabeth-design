<script setup lang="ts">
import { computed, useId, type PropType } from "vue";
import type { ControlSize } from "../../../parts/sizes.ts";

interface LabelledControl {
  readonly id: string;
  readonly describedBy: string | undefined;
  readonly invalid: boolean;
  readonly size: ControlSize;
}

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String as PropType<string | undefined>, default: undefined },
  error: { type: String as PropType<string | undefined>, default: undefined },
});
defineSlots<{ default(control: LabelledControl): unknown }>();

const controlId = useId();
const supportId = useId();
const support = computed(() => props.error || props.hint);
</script>

<template>
  <div class="ai-field">
    <div class="ai-labelled" :data-label="label">
      <label :for="controlId" class="ai-field-label">{{ label }}</label>
      <slot :id="controlId" :described-by="support && supportId" :invalid="Boolean(error)" size="m" />
    </div>
    <Transition name="rp-reveal">
      <div v-if="support" class="rp-reveal fast">
        <div>
          <Transition name="rp-fade" mode="out-in">
            <p v-if="error" :id="supportId" key="error" class="support error type-body-small">{{ error }}</p>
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
  align-content: start;
  min-inline-size: 0;
  text-align: start;
}

.ai-field:has(:disabled, .is-disabled) .support {
  opacity: var(--disabled-alpha);
}

.support {
  margin: 0;
  padding-block-start: var(--space-4);
  padding-inline: var(--space-16);
  color: var(--text-subtle);
}

.error {
  color: var(--danger-text);
}
</style>
