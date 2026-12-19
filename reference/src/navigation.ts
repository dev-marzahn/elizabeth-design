import { computed, nextTick, onBeforeUnmount, ref } from "vue";
import type { PlacedEntry } from "./catalogue.ts";

function fragment(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch (error) {
    if (error instanceof URIError) return "";
    throw error;
  }
}

export function useCurrentEntry(entries: readonly PlacedEntry[]) {
  const requested = ref(fragment());
  const current = computed(() => entries.find(({ entry }) => entry.id === requested.value) ?? entries[0]);

  function follow(): void {
    requested.value = fragment();
    void nextTick(() => {
      const id = current.value?.entry.id;
      if (id) document.getElementById(id)?.focus();
    });
  }

  window.addEventListener("hashchange", follow);
  onBeforeUnmount(() => window.removeEventListener("hashchange", follow));
  return current;
}
