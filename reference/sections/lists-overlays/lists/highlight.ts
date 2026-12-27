import { shallowRef } from "vue";
import { motionReduced } from "../../../parts/motion.ts";
import type { Highlight } from "../parts/ListRow.vue";

export function useLiveHighlight<Key>() {
  const target = shallowRef<{ key: Key; phase: Highlight } | null>(null);

  function flash(key: Key): void {
    target.value = motionReduced() ? null : { key, phase: "on" };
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
