import { computed, ref, useId } from "vue";

const openingKeys = ["ArrowDown", "ArrowUp"];

export function useMenuTrigger(pickable: () => boolean = () => true) {
  const menuId = useId();
  const open = ref(false);
  const holder = ref<HTMLElement | null>(null);

  const triggerAttributes = computed(() => ({
    "aria-haspopup": "listbox" as const,
    "aria-expanded": open.value,
    "aria-controls": menuId,
  }));

  function trigger(): HTMLElement | null {
    return holder.value?.querySelector<HTMLElement>(`[aria-controls="${menuId}"]`) ?? null;
  }

  function returnFocus(): void {
    trigger()?.focus();
  }

  function toggle(): void {
    if (!open.value) {
      open.value = pickable();
      return;
    }
    open.value = false;
    returnFocus();
  }

  function openByKey(event: KeyboardEvent): void {
    if (!openingKeys.includes(event.key)) return;
    event.preventDefault();
    open.value = pickable();
  }

  function closeWhenFocusLeaves(event: FocusEvent): void {
    const stillInside = event.relatedTarget instanceof Node && holder.value?.contains(event.relatedTarget);
    if (!stillInside) open.value = false;
  }

  return { menuId, open, holder, triggerAttributes, toggle, openByKey, closeWhenFocusLeaves, returnFocus };
}
