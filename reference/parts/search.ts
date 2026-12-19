export interface Scope {
  readonly count: number;
  readonly one: string;
  readonly other: string;
}

const plural = new Intl.PluralRules("en");

export function scopeHint(scope: Scope): string {
  const noun = plural.select(scope.count) === "one" ? scope.one : scope.other;
  return `Search ${scope.count} ${noun}`;
}
