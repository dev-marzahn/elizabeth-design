const modifiers = {
  "⌘": { held: "metaKey", spoken: "Command", aria: "Meta" },
  "⌃": { held: "ctrlKey", spoken: "Control", aria: "Control" },
  "⌥": { held: "altKey", spoken: "Option", aria: "Alt" },
  "⇧": { held: "shiftKey", spoken: "Shift", aria: "Shift" },
} as const satisfies Record<string, { held: keyof KeyboardEvent; spoken: string; aria: string }>;

type Modifier = keyof typeof modifiers;
const chordModifiers: readonly Modifier[] = ["⌘", "⌃", "⌥"];

function isModifier(key: string): key is Modifier {
  return Object.hasOwn(modifiers, key);
}

export function spokenKey(key: string): string | undefined {
  return isModifier(key) ? modifiers[key].spoken : undefined;
}

export function ariaShortcut(keys: readonly string[]): string {
  return keys.map((key) => (isModifier(key) ? modifiers[key].aria : key.toUpperCase())).join("+");
}

export function typesText(keys: readonly string[]): boolean {
  return !keys.some((key) => isModifier(key) && chordModifiers.includes(key));
}

export function pressesShortcut(event: KeyboardEvent, keys: readonly string[]): boolean {
  const [main, ...extra] = keys.filter((key) => !isModifier(key));
  if (main === undefined || extra.length > 0) return false;
  const chordMatches = chordModifiers.every((modifier) => event[modifiers[modifier].held] === keys.includes(modifier));
  const shiftMatches = !keys.includes("⇧") || event.shiftKey;
  return chordMatches && shiftMatches && event.key.toLowerCase() === main.toLowerCase();
}

export function isTextEntry(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select"));
}
