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

export function linesOfText(text) {
  const range = text.ownerDocument.createRange();
  range.selectNodeContents(text);
  return [...range.getClientRects()];
}

export function textLines(element) {
  const texts = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const lines = [];
  while (texts.nextNode()) lines.push(...linesOfText(texts.currentNode));
  return lines;
}

const textWidthProperties = ["fontFamily", "fontSize", "fontStyle", "fontWeight", "fontVariantNumeric", "letterSpacing"];

export function inputTextWidth(input) {
  const page = input.ownerDocument;
  const copy = page.createElement("span");
  copy.textContent = input.value || input.placeholder;
  copy.style.cssText = "position: absolute; inline-size: max-content; white-space: pre; visibility: hidden";
  const style = getComputedStyle(input);
  for (const property of textWidthProperties) copy.style[property] = style[property];
  page.body.append(copy);
  const { width } = copy.getBoundingClientRect();
  copy.remove();
  return width;
}
