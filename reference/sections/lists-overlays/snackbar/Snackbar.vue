<script setup lang="ts">
import Icon from "../../../parts/Icon.vue";
import type { InteractionFlag } from "../../../parts/states.ts";

withDefaults(defineProps<{ message: string; action?: string | null; flags?: readonly InteractionFlag[] }>(), { action: null, flags: () => [] });
const emit = defineEmits<{ act: []; dismiss: [] }>();

function dismissOnEscape(event: KeyboardEvent): void {
  if (event.key === "Escape") emit("dismiss");
}
</script>

<template>
  <div class="snackbar" @keydown="dismissOnEscape">
    <p class="message type-body-medium">{{ message }}</p>
    <button v-if="action" type="button" class="rp-control on-inverse snack-action type-label-large" :class="flags" @click="emit('act')">{{ action }}</button>
    <button
      type="button"
      class="rp-control on-inverse dismiss"
      :class="action ? [] : flags"
      aria-label="Dismiss"
      @click="emit('dismiss')"
    >
      <Icon name="close" size="small" />
    </button>
  </div>
</template>

<style scoped>
.snackbar {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding-block: var(--space-4);
  padding-inline: var(--space-16) var(--space-4);
  border-radius: var(--radius-brand);
  background: var(--inverse);
  color: var(--inverse-fg);
  box-shadow: var(--shadow-elev);
  text-align: start;
}

.message {
  flex: 1;
  margin: 0;
}

.snack-action,
.dismiss {
  display: grid;
  place-items: center;
  min-inline-size: var(--target);
  min-block-size: var(--target);
  border: none;
  border-radius: var(--radius-brand);
  background: transparent;
}

.snack-action {
  padding-inline: var(--space-12);
  color: var(--inverse-accent);
  text-decoration-line: underline;
  text-decoration-thickness: var(--hairline);
  text-underline-offset: var(--space-4);
  text-decoration-color: transparent;
  transition: text-decoration-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.snack-action:hover,
.snack-action.is-hover,
.snack-action:active,
.snack-action.is-pressed,
.snack-action:focus-visible,
.snack-action.is-focus {
  text-decoration-color: currentColor;
}

.dismiss {
  color: var(--inverse-fg);
}
</style>
