export interface Scope {
  readonly count?: number;
  readonly one: string;
  readonly other: string;
}

const plural = new Intl.PluralRules("en");

export function scopeHint({ count, one, other }: Scope): string {
  if (count === undefined) return `Search ${other}`;
  return `Search ${count} ${plural.select(count) === "one" ? one : other}`;
}
