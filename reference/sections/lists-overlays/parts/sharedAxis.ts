export type Axis = "vertical" | "horizontal";

const transitionNames = {
  vertical: { ahead: "lo-later", behind: "lo-earlier" },
  horizontal: { ahead: "lo-forward", behind: "lo-backward" },
} as const satisfies Record<Axis, { ahead: string; behind: string }>;

export function sharedAxis(axis: Axis, ahead: boolean): string {
  const names = transitionNames[axis];
  return ahead ? names.ahead : names.behind;
}

export function movesAhead<Item>(order: readonly Item[], from: Item, to: Item): boolean {
  return order.indexOf(to) > order.indexOf(from);
}
