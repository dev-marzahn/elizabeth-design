import { readonly, shallowRef } from "vue";

function* endlessly<Item>(items: readonly [Item, ...Item[]]): Generator<Item, never> {
  for (;;) yield* items;
}

export function useCycle<Item>(items: readonly [Item, ...Item[]]) {
  const sequence = endlessly(items);
  const current = shallowRef(sequence.next().value);

  function advance(): void {
    current.value = sequence.next().value;
  }

  return { current: readonly(current), advance };
}
