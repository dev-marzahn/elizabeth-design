<script setup lang="ts">
import { computed, onBeforeUnmount, type PropType, ref } from "vue";
import Icon from "../../../parts/Icon.vue";
import IconButton from "../../../parts/IconButton.vue";
import { effectDuration, plainDuration } from "../../../parts/motion.ts";
import { controlState, type PressableState } from "../../../parts/states.ts";

const props = defineProps({
  text: { type: String, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
  copied: { type: Boolean, default: false },
});
const emit = defineEmits<{ copied: []; failed: [] }>();

const shown = computed(() => controlState(props.state));
const confirming = ref(false);
const showsCheck = computed(() => confirming.value || props.copied);
let timer: ReturnType<typeof setTimeout> | undefined;

function showCopied(): void {
  clearTimeout(timer);
  confirming.value = true;
  timer = setTimeout(() => (confirming.value = false), effectDuration("fast") + plainDuration("copy-feedback"));
}

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.text);
    showCopied();
    emit("copied");
  } catch {
    emit("failed");
  }
}

onBeforeUnmount(() => clearTimeout(timer));

defineExpose({ showCopied });
</script>

<template>
  <span class="copy-control">
    <IconButton class="copy" label="Copy" :look="shown.look" :disabled="shown.disabled" @click="copy">
      <Icon size="inline" name="copy" class="icon" :class="{ hidden: showsCheck }" />
      <Icon size="inline" name="check" class="icon check" :class="{ hidden: !showsCheck }" />
    </IconButton>
    <span class="rp-visually-hidden" aria-live="polite">{{ showsCheck ? "Copied" : "" }}</span>
  </span>
</template>

<style scoped>
.copy-control {
  position: relative;
  display: inline-flex;
}

.copy {
  display: inline-grid;
  place-items: center;
}

.icon {
  grid-area: 1 / 1;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.check {
  color: var(--success-text);
}

.hidden {
  opacity: 0;
}
</style>
