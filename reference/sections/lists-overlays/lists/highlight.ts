import { shallowRef } from "vue";
import type { Highlight } from "./ListRow.vue";

const reducedMotion = "(prefers-reduced-motion: reduce)";

export function useLiveHighlight<Key>() {
  const target = shallowRef<{ key: Key; phase: Highlight } | null>(null);

  function flash(key: Key): void {
    target.value = matchMedia(reducedMotion).matches ? null : { key, phase: "on" };
  }

  function settled(key: Key): void {
    const current = target.value;
    if (current?.key !== key) return;
    target.value = current.phase === "on" ? { key, phase: "fading" } : null;
  }

  function highlightOf(key: Key): Highlight | null {
    return target.value?.key === key ? target.value.phase : null;
  }

  return { flash, settled, highlightOf };
}
