import { inject, type InjectionKey, provide } from "vue";

type TakeNameFrom = () => DOMRect | null;

const nameHandOff: InjectionKey<TakeNameFrom> = Symbol("name hand-off");

export function provideNameHandOff(): (from: DOMRect) => void {
  let pending: DOMRect | null = null;
  provide(nameHandOff, () => {
    const from = pending;
    pending = null;
    return from;
  });
  return (from) => {
    pending = from;
  };
}

export function injectNameHandOff(): TakeNameFrom {
  return inject(nameHandOff, () => null);
}
