import { inject, type InjectionKey } from "vue";

export type WriteText = (text: string) => Promise<void>;

export const clipboardKey: InjectionKey<WriteText> = Symbol("clipboard");

export function systemClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function useClipboard(): WriteText {
  return inject(clipboardKey, systemClipboard);
}
