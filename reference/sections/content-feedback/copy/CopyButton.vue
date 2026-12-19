<script setup lang="ts">
import { computed, onBeforeUnmount, type PropType, ref } from "vue";
import Glyph from "../parts/Glyph.vue";
import { fadeDuration, plainDuration } from "../parts/plainDuration.ts";
import { frozenStateClass, type PressableState } from "../parts/sampleState.ts";

const props = defineProps({
  text: { type: String, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
  copied: { type: Boolean, default: false },
});
const emit = defineEmits<{ copied: []; failed: [] }>();

const confirming = ref(false);
const showsCheck = computed(() => confirming.value || props.copied);
let timer: ReturnType<typeof setTimeout> | undefined;

function showCopied(): void {
  clearTimeout(timer);
  confirming.value = true;
  timer = setTimeout(() => (confirming.value = false), fadeDuration("effects-fast") + plainDuration("copy-feedback"));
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
    <button
      type="button"
      class="copy cf-control cf-button icon-only"
      :class="frozenStateClass(state)"
      :disabled="state === 'Disabled'"
      aria-label="Copy"
      @click="copy"
    >
      <Glyph name="copy" class="icon" :class="{ hidden: showsCheck }" />
      <Glyph name="check" class="icon check" :class="{ hidden: !showsCheck }" />
    </button>
    <span class="cf-announce" aria-live="polite">{{ showsCheck ? "Copied" : "" }}</span>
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
