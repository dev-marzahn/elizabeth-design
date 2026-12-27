export const nextFrame = () => new Promise(requestAnimationFrame);

export async function layoutSettled(page) {
  await nextFrame();
  await page.fonts.ready;
  await nextFrame();
  await nextFrame();
}

export function finishTransitions(page) {
  for (const motion of page.getAnimations()) if (motion instanceof page.defaultView.CSSTransition) motion.finish();
}

export async function atTypeSizes(page, typeSizes, check) {
  const root = page.documentElement;
  for (const typeSize of typeSizes) {
    root.style.fontSize = typeSize;
    await layoutSettled(page);
    finishTransitions(page);
    await check(typeSize);
  }
  root.style.fontSize = "";
  await layoutSettled(page);
}

export const atEachTypeSize = (page, check) => atTypeSizes(page, ["100%", "130%", "200%"], check);

export const same = (length, other) => Math.abs(length - other) <= 0.5;

export const heightOf = (element) => element.getBoundingClientRect().height;

export function contentWidth(element) {
  const { paddingLeft, paddingRight } = getComputedStyle(element);
  return element.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
}

export function textLines(element) {
  const texts = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const lines = [];
  while (texts.nextNode()) {
    const range = element.ownerDocument.createRange();
    range.selectNodeContents(texts.currentNode);
    lines.push(...range.getClientRects());
  }
  return lines;
}
