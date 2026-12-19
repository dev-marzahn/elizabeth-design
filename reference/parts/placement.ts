export interface Size {
  readonly width: number;
  readonly height: number;
}

export type Box = Pick<DOMRectReadOnly, "top" | "bottom" | "left" | "right">;

export interface MenuPlacement {
  readonly above: boolean;
  readonly end: boolean;
  readonly origin: string;
}

export const belowFromStart: MenuPlacement = { above: false, end: false, origin: "0% 0%" };

export function placementFacing(anchor: Box, menu: Size, viewport: Size, rightToLeft: boolean): MenuPlacement {
  const roomBelow = viewport.height - anchor.bottom;
  const above = menu.height > roomBelow && anchor.top > roomBelow;
  const end = rightToLeft ? anchor.right - menu.width < 0 : anchor.left + menu.width > viewport.width;
  const alignedRight = end !== rightToLeft;
  const menuLeft = alignedRight ? anchor.right - menu.width : anchor.left;
  const anchorCentre = (anchor.left + anchor.right) / 2 - menuLeft;
  const nearest = Math.min(Math.max(anchorCentre, 0), menu.width);
  return { above, end, origin: `${(nearest / menu.width) * 100}% ${above ? "100%" : "0%"}` };
}

export function placementOf(anchor: HTMLElement, menu: HTMLElement): MenuPlacement {
  return placementFacing(
    anchor.getBoundingClientRect(),
    { width: menu.offsetWidth, height: menu.offsetHeight },
    { width: document.documentElement.clientWidth, height: window.innerHeight },
    getComputedStyle(menu).direction === "rtl",
  );
}
