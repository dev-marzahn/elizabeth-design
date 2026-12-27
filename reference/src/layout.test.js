const nextFrame = () => new Promise(requestAnimationFrame);

async function layoutSettled(page) {
  await nextFrame();
  await page.fonts.ready;
  await nextFrame();
  await nextFrame();
}

async function show(frame, hash) {
  const page = frame.contentWindow;
  if (page.location.hash !== hash) {
    const changed = new Promise((resolve) => page.addEventListener("hashchange", resolve, { once: true }));
    page.location.replace(hash);
    await changed;
  }
  await layoutSettled(page.document);
  if (page.document.querySelector("main h2")?.id !== hash.slice(1)) throw new Error(`Missing entry ${hash}`);
  return page.document;
}

export async function checkLayout() {
  const frame = document.createElement("iframe");
  frame.style.cssText = `position:fixed;inset:0;height:${windowHeight}px;border:0`;
  frame.src = "/#workbench-list";
  const loaded = new Promise((resolve) => frame.onload = resolve);
  document.body.append(frame);
  const failures = [];
  try {
    await loaded;
    const fine = frame.contentWindow.matchMedia("(pointer: fine)").matches;
    if (!fine) console.warn("Skipping fine-pointer dense coverage; testing touch layout instead");
    const phoneWidths = [360, 390];
    const widePageWidths = [840, 1280, 1920];
    const detailOnlyWidths = [860, 920];
    for (const width of [...widePageWidths, ...detailOnlyWidths]) {
      frame.width = String(width);
      const workbench = await show(frame, "#workbench-list");
      if (fine && workbench.documentElement.dataset.density !== "dense") throw new Error(`${width}: expected dense layout`);
      await checkDetail(workbench, width, failures);
    }
    for (const width of [...phoneWidths, ...widePageWidths]) {
      frame.width = String(width);
      await checkEntries(frame, width, failures);
    }
    await checkLateFonts(frame, failures);
  } finally {
    frame.remove();
  }
  if (failures.length) throw new Error([...new Set(failures)].join("\n"));
}

async function checkEntries(frame, width, failures) {
  const firstPage = await show(frame, "#button");
  const hashes = Array.from(firstPage.querySelectorAll(catalogueLink), (link) => link.hash);
  if (!hashes.includes("#slider")) throw new Error("Missing catalogue links");
  await checkCatalogueLinks(firstPage, width, failures);
  for (const hash of hashes) {
    const page = await show(frame, hash);
    const root = page.documentElement;
    checkTabWidths(page, width, hash, failures);
    if (hash === "#button" || hash === "#icon-button") checkOutlinedEdges(page, hash, failures);
    await checksAtEveryWidth[hash]?.(page, width, failures);
    if (hash === "#slider") {
      checkSliders(page, width, failures);
      root.dir = "rtl";
      checkSliders(page, width, failures);
      root.dir = "ltr";
    }
    await checkFit(page, width, hash, failures);
    await checkOpenedOverlays(page, width, failures);
  }
}

const catalogueLink = "nav[aria-label='Components'] a";

async function checkCatalogueLinks(page, width, failures) {
  const drawer = page.querySelector(".page > .top-bar dialog");
  drawer?.showModal();
  await atEachTypeSize(page, (typeSize) => {
    for (const link of page.querySelectorAll(catalogueLink)) {
      const box = link.getBoundingClientRect();
      const whole = textLines(link).every((line) => line.top >= box.top - 1 && line.bottom <= box.bottom + 1);
      if (!whole) failures.push(`${width} at ${typeSize} type: the catalogue link "${link.textContent}" is ${box.height} high, less than its text`);
    }
    const list = page.querySelector(drawer ? ".page > .top-bar dialog" : ".page > .body > .rail > nav");
    if (list.scrollWidth > list.clientWidth) {
      failures.push(`${width} at ${typeSize} type: the catalogue links need ${list.scrollWidth} and are cut at ${list.clientWidth}`);
    }
  });
  drawer?.close();
}

const isShown = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !element.closest(".rp-visually-hidden");

const cutEdges = [
  { overflow: "overflowX", start: "left", end: "right", rounding: 1 },
  { overflow: "overflowY", start: "top", end: "bottom", rounding: 2 },
];

function boxThatCuts(line, element) {
  for (const { overflow, start, end, rounding } of cutEdges) {
    let shown = line;
    for (let box = element; box; box = box.parentElement) {
      const behaviour = getComputedStyle(box)[overflow];
      if (behaviour === "visible") continue;
      const bounds = box.getBoundingClientRect();
      if (behaviour === "auto" || behaviour === "scroll") shown = bounds;
      else if (shown[start] < bounds[start] - rounding || shown[end] > bounds[end] + rounding) return box;
    }
  }
  return null;
}

const textThatMayBeCut = ".list-row :is(.name, .excerpt), .avatar > .initial";

function checkWholeTexts(root, name, failures) {
  const texts = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT, ({ textContent }) =>
    textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT);
  while (texts.nextNode()) {
    const element = texts.currentNode.parentElement;
    if (element.closest(textThatMayBeCut) || !isShown(element)) continue;
    const cut = textLines(element).find((line) => boxThatCuts(line, element));
    if (cut) failures.push(`${name}: "${texts.currentNode.textContent.trim()}" is cut by .${boxThatCuts(cut, element).classList[0]}`);
  }
}

function contentWidth(element) {
  const { paddingLeft, paddingRight } = getComputedStyle(element);
  return element.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
}

function inputTextWidth(input) {
  const context = input.ownerDocument.createElement("canvas").getContext("2d");
  context.font = getComputedStyle(input).font;
  return context.measureText(input.value || input.placeholder).width;
}

const roomForFields = ".overlay-body > .top, .overlay-body .content, .pane, .live-list, .line, .sample, .try";

const fillsItsRoom = (box) => box.getBoundingClientRect().width >= contentWidth(box.closest(roomForFields)) - 0.5;

function checkFieldTexts(root, typeSize, name, failures) {
  for (const input of root.querySelectorAll("input.rp-bare-input")) {
    const needed = inputTextWidth(input);
    if (needed <= input.clientWidth + 1 || !isShown(input)) continue;
    const mustBeWhole = typeSize === "100%" && input.closest(".sample");
    if (mustBeWhole || !fillsItsRoom(input.closest(".rp-field-box"))) {
      failures.push(`${name}: "${input.value || input.placeholder}" needs ${needed} and is cut at ${input.clientWidth}`);
    }
  }
}

const drawnPastItsPart = ".rp-state-layer, .segmented .scroller";

function widerThan(room, parent) {
  for (const element of parent.children) {
    if (element.matches(drawnPastItsPart) || !isShown(element)) continue;
    const box = element.getBoundingClientRect();
    if (box.width && (box.left < room.left - 0.5 || box.right > room.right + 0.5)) return element;
    const wider = getComputedStyle(element).overflowX === "visible" && widerThan(room, element);
    if (wider) return wider;
  }
  return null;
}

function checkLiveExampleWidth(page, name, failures) {
  const card = page.querySelector(".try");
  if (!card) return;
  const { left } = card.getBoundingClientRect();
  const start = left + card.clientLeft + parseFloat(getComputedStyle(card).paddingLeft);
  const room = { left: start, right: start + contentWidth(card) };
  const wider = widerThan(room, card);
  if (!wider) return;
  const box = wider.getBoundingClientRect();
  failures.push(`${name}: in the live example, .${wider.classList[0]} runs from ${box.left - room.left} to ${box.right - room.left} in a room of ${contentWidth(card)}`);
}

function checkInitials(page, name, failures) {
  for (const initial of page.querySelectorAll(":is(.avatar, .logo) > .initial")) {
    const picture = initial.parentElement;
    const size = parseFloat(getComputedStyle(picture).getPropertyValue(picture.matches(".tile") ? "--image-tile" : "--avatar"));
    checkSameHeight([picture], size, `${name}: the picture`, failures);
    const box = picture.getBoundingClientRect();
    const letter = initial.getBoundingClientRect();
    const [above, below] = [letter.top - box.top, box.bottom - letter.bottom];
    if (!same(above, below)) failures.push(`${name}: the letter ${initial.textContent} is ${(above - below) / 2} below the centre of its picture`);
  }
}

function reachPastRoundEnd(key, box) {
  const end = box.getBoundingClientRect();
  const corner = key.getBoundingClientRect();
  const endRadius = end.height / 2;
  const cornerRadius = parseFloat(getComputedStyle(key).borderTopRightRadius);
  const across = corner.right - cornerRadius - (end.right - endRadius);
  const middle = end.top + endRadius;
  const furthest = Math.max(
    Math.hypot(across, corner.top + cornerRadius - middle),
    Math.hypot(across, corner.bottom - cornerRadius - middle),
  );
  return furthest + cornerRadius - endRadius;
}

function checkShortcuts(page, typeSize, name, failures) {
  for (const shortcut of page.querySelectorAll(".search-box > .shortcut")) {
    const box = shortcut.parentElement;
    const past = reachPastRoundEnd(shortcut.querySelector(".key:last-child"), box);
    if (past > 0.1) failures.push(`${name}: the shortcut's corner is ${past} outside the round end of its search`);
    if (typeSize !== "100%" || !box.matches(".xs")) continue;
    const inset = box.getBoundingClientRect().right - shortcut.getBoundingClientRect().right;
    const expected = parseFloat(getComputedStyle(box).getPropertyValue("--space-4"));
    if (!same(inset, expected)) failures.push(`${name}: the shortcut in an XS search is ${inset} from the end, expected ${expected}`);
  }
}

async function checkFit(page, width, hash, failures) {
  await atEachTypeSize(page, (typeSize) => {
    const name = `${width} ${hash} at ${typeSize} type`;
    const root = page.documentElement;
    if (root.scrollWidth > root.clientWidth) failures.push(`${name}: horizontal page scroll`);
    const main = page.querySelector("main");
    checkWholeTexts(main, name, failures);
    checkFieldTexts(main, typeSize, name, failures);
    checkLiveExampleWidth(page, name, failures);
    checkInitials(page, name, failures);
    checkShortcuts(page, typeSize, name, failures);
  });
}

async function openOverlay(button) {
  button.click();
  await nextFrame();
  await nextFrame();
  const overlay = button.ownerDocument.querySelector("dialog[open]");
  for (const motion of overlay.getAnimations({ subtree: true })) motion.finish();
  return overlay;
}

async function checkOpenedOverlays(page, width, failures) {
  for (const button of page.querySelectorAll(".try [aria-haspopup='dialog']")) {
    const overlay = await openOverlay(button);
    await atEachTypeSize(page, (typeSize) => {
      const name = `${width} ${button.textContent.trim()}, open at ${typeSize} type`;
      for (const box of [overlay, overlay.querySelector(".scroller")]) {
        if (box.scrollWidth > box.clientWidth) failures.push(`${name}: .${box.classList[0]} needs ${box.scrollWidth} and is ${box.clientWidth} wide`);
      }
      checkWholeTexts(overlay, name, failures);
      checkFieldTexts(overlay, typeSize, name, failures);
    });
    overlay.close();
    await nextFrame();
  }
}

function checkTabWidths(page, width, hash, failures) {
  for (const tab of page.querySelectorAll(".segmented [role='radio']")) {
    const tabWidth = tab.getBoundingClientRect().width;
    const target = parseFloat(getComputedStyle(tab).getPropertyValue("--target"));
    if (tabWidth < target && !same(tabWidth, target)) {
      failures.push(`${width} ${hash}: the tab "${tab.textContent.trim()}" is ${tabWidth} wide, narrower than its tap area ${target}`);
    }
  }
}

const same = (length, other) => Math.abs(length - other) <= 0.5;

const trackAlone = {
  rule: "the track runs the full width without a fill",
  holds: ({ bar, fill, track }) => fill.width === 0 && same(track.width, bar.width),
};
const fillAlone = {
  rule: "the fill runs the full width without a track",
  holds: ({ bar, fill, track }) => track.width === 0 && same(fill.width, bar.width),
};
const fillOf = (percent) => ({
  rule: `the fill is ${percent}% of the bar`,
  holds: ({ bar, fill }) => same(fill.width, (bar.width * percent) / 100),
});
const stoppedAt = (percent) => ({
  rule: `${fillOf(percent).rule} and a note as wide as the bar sits below it`,
  holds: (parts) =>
    fillOf(percent).holds(parts) && parts.note && same(parts.note.width, parts.bar.width) && parts.note.top > parts.bar.bottom,
});
const progressShapes = {
  "Tones, ltr 0%": trackAlone,
  "Tones, ltr 60%": fillOf(60),
  "Tones, ltr 100%": fillAlone,
  "Edge values, ltr Under 1%": { rule: "the fill is as long as it is thick", holds: ({ fill }) => same(fill.width, fill.height) },
  "Edge values, ltr 99%": {
    rule: "a visible gap parts the fill from a track as long as it is thick",
    holds: ({ gap, track }) => gap >= 2 && same(track.width, track.height),
  },
  "Edge values, ltr 124%": fillAlone,
  "Edge values, ltr Missing": trackAlone,
  "Limits and amounts, ltr €41 of €50": fillOf(82),
  "Limits and amounts, ltr 100%": fillAlone,
  "Limits and amounts, ltr €5 of €0": fillAlone,
  "Failed work, ltr 60%": stoppedAt(60),
  "Right to left, rtl 0%": trackAlone,
  "Right to left, rtl 60%": fillOf(60),
  "Right to left, rtl 100%": fillAlone,
};

function progressParts(element, direction) {
  const bar = element.getBoundingClientRect();
  const fill = element.querySelector(".fill").getBoundingClientRect();
  const track = element.querySelector(".track").getBoundingClientRect();
  const note = element.closest(".sample").querySelector(".note")?.getBoundingClientRect();
  return direction === "rtl"
    ? { bar, fill, track, note, fillInset: bar.right - fill.right, gap: fill.left - track.right, trackInset: track.left - bar.left }
    : { bar, fill, track, note, fillInset: fill.left - bar.left, gap: track.left - fill.right, trackInset: bar.right - track.right };
}

function checkProgressBars(page, width, failures) {
  const unseen = new Set(Object.keys(progressShapes));
  for (const element of page.querySelectorAll(".sample .bar")) {
    const { direction } = page.defaultView.getComputedStyle(element);
    const value = element.getAttribute("aria-valuetext")?.split(",")[0] ?? "Missing";
    const grid = element.closest(".size").querySelector(".title").textContent;
    const name = `${grid}, ${direction} ${value}`;
    const shape = progressShapes[name];
    if (!shape) throw new Error(`Unexpected progress bar sample ${name}`);
    unseen.delete(name);
    const parts = progressParts(element, direction);
    if (!same(parts.fillInset, 0)) failures.push(`${width} ${name}: the fill does not touch the start edge`);
    if (!same(parts.trackInset, 0)) failures.push(`${width} ${name}: the track does not touch the end edge`);
    if (!shape.holds(parts)) failures.push(`${width} ${name}: expected that ${shape.rule}`);
  }
  if (unseen.size) throw new Error(`Missing progress bar samples: ${[...unseen].join(", ")}`);
}

const fadesAboveFooter = [["below"], ["above", "below"], ["above"]];
const fadesWithoutFooter = [[], ["above"], ["above"]];
const scrolledDialogs = {
  Dialog: fadesAboveFooter,
  "Bottom sheet": fadesAboveFooter,
  "End drawer": fadesWithoutFooter,
  "Standing panel": fadesWithoutFooter,
};
const scrolledChoices = { ModelPicker: fadesAboveFooter };

function textLines(element) {
  const texts = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const lines = [];
  while (texts.nextNode()) {
    const range = element.ownerDocument.createRange();
    range.selectNodeContents(texts.currentNode);
    lines.push(...range.getClientRects());
  }
  return lines;
}

const lineCount = (element) => new Set(textLines(element).map(({ top }) => Math.round(top))).size;

function checkFade(fade, scroller, name, failures) {
  const box = fade.getBoundingClientRect();
  const view = scroller.getBoundingClientRect();
  const height = parseFloat(getComputedStyle(fade).getPropertyValue("--space-24"));
  const edge = fade.matches(".above") ? "top" : "bottom";
  if (!same(box[edge], view[edge]) || !same(box.width, view.width) || !same(box.height, height)) {
    failures.push(`${name}: the ${edge} fade does not span the edge of the scrolled content`);
  }
}

function checkTextUnderFade(fade, scroller, name, failures) {
  const box = fade.getBoundingClientRect();
  const middles = textLines(scroller).map((line) => (line.top + line.bottom) / 2);
  if (!middles.some((middle) => middle > box.top && middle < box.bottom)) failures.push(`${name}: no line of text under a fade`);
}

function checkScrolledSample(sample, position, expected, name, failures) {
  const scroller = sample.querySelector(".scroller");
  const distance = scroller.scrollHeight - scroller.clientHeight;
  if (distance < scroller.clientHeight) failures.push(`${name}: the content is less than twice as high as its space`);
  if (Math.abs(scroller.scrollTop - distance * position) > 1) failures.push(`${name}: scrolled to ${scroller.scrollTop} of ${distance}`);
  const shown = [...sample.querySelectorAll(".fade")].filter((fade) => getComputedStyle(fade).opacity === "1");
  const edges = shown.map((fade) => (fade.matches(".above") ? "above" : "below"));
  if (edges.join() !== expected.join()) failures.push(`${name}: fades ${edges.join(" and ") || "nowhere"}, expected ${expected.join(" and ") || "nowhere"}`);
  const partWay = position > 0 && position < 1;
  for (const fade of shown) {
    checkFade(fade, scroller, name, failures);
    if (partWay) checkTextUnderFade(fade, scroller, name, failures);
  }
}

function gridTitled(page, title) {
  const grid = [...page.querySelectorAll(".size")].find((size) => size.querySelector(".title").textContent === title);
  if (!grid) throw new Error(`Missing grid ${title}`);
  return grid;
}

function checkScrolledSamples(page, title, variants, width, failures) {
  const grid = gridTitled(page, title);
  for (const [variant, columns] of Object.entries(variants)) {
    const samples = grid.querySelectorAll(`.sample[data-variant="${variant}"]`);
    if (samples.length !== columns.length) throw new Error(`${title}: expected ${columns.length} ${variant} samples, found ${samples.length}`);
    for (const [index, expected] of columns.entries()) {
      const position = index / (columns.length - 1);
      checkScrolledSample(samples[index], position, expected, `${width} ${variant} at ${position * 100}%`, failures);
    }
  }
}

const windowHeight = 800;
const shortWindowHeight = 320;

function focusRingRoom(element) {
  const style = getComputedStyle(element);
  return parseFloat(style.getPropertyValue("--focus-width")) + parseFloat(style.getPropertyValue("--focus-offset"));
}

function clearSpace(region) {
  const scroller = region.querySelector(".scroller");
  const view = scroller.getBoundingClientRect();
  const hiddenBelow = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
  return {
    top: scroller.scrollTop > 1 ? region.querySelector(".above").getBoundingClientRect().bottom : view.top,
    bottom: hiddenBelow > 1 ? region.querySelector(".below").getBoundingClientRect().top : view.bottom,
  };
}

function checkClearOfFades(control, region, name, failures) {
  const box = control.getBoundingClientRect();
  const ring = focusRingRoom(control);
  const outline = { top: box.top - ring, bottom: box.bottom + ring };
  const clear = clearSpace(region);
  const taller = outline.bottom - outline.top > clear.bottom - clear.top + 1;
  const startShows = outline.top >= clear.top - 1 && box.top < clear.bottom;
  const endShows = taller || outline.bottom <= clear.bottom + 1;
  if (!startShows || !endShows) failures.push(`${name}: "${control.textContent.trim()}" is under a fade while it has focus`);
}

function focusIn(input, options) {
  input.focus(options);
  const page = input.ownerDocument;
  if (!page.hasFocus()) input.dispatchEvent(new page.defaultView.FocusEvent("focusin", { bubbles: true }));
}

function scrollUnderBottomFade(control, scroller) {
  scroller.scrollTop += control.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom;
}

const pressesWithoutRelease = {
  "a right press": (control, { MouseEvent }) => {
    control.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 2 }));
  },
  "a press ended by a context menu": (control, { MouseEvent }) => {
    control.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    control.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
  },
  "a press ended by a cancelled pointer": (control, { MouseEvent, PointerEvent }) => {
    control.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    control.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
  },
  "a press ended by the window losing focus": (control, page) => {
    control.dispatchEvent(new page.MouseEvent("mousedown", { bubbles: true }));
    page.dispatchEvent(new page.FocusEvent("blur"));
  },
};

function checkFocusAfterPressesWithoutRelease(input, region, name, failures) {
  const control = input.closest(".rp-control");
  for (const [description, press] of Object.entries(pressesWithoutRelease)) {
    input.blur();
    scrollUnderBottomFade(control, region.querySelector(".scroller"));
    press(control, input.ownerDocument.defaultView);
    focusIn(input, { preventScroll: true });
    checkClearOfFades(control, region, `${name}, after ${description}`, failures);
  }
}

async function checkPress(input, region, name, failures) {
  const { MouseEvent } = input.ownerDocument.defaultView;
  const scroller = region.querySelector(".scroller");
  const control = input.closest(".rp-control");
  scrollUnderBottomFade(control, scroller);
  const before = scroller.scrollTop;
  control.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  focusIn(input, { preventScroll: true });
  if (scroller.scrollTop !== before) failures.push(`${name}: the content moves before a press is released`);
  control.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
  await nextFrame();
  await nextFrame();
  if (scroller.scrollTop === before) failures.push(`${name}: a control pressed under a fade stays there after the release`);
  checkClearOfFades(control, region, `${name}, pressed`, failures);
}

async function checkLiveOverlay(page, trigger, name, failures) {
  const button = [...page.querySelectorAll(".try button")].find((candidate) => candidate.textContent.trim().startsWith(trigger));
  if (!button) throw new Error(`Missing live example ${trigger}`);
  const overlay = await openOverlay(button);
  const region = overlay.querySelector(".scroll-region");
  const scroller = region.querySelector(".scroller");
  if (scroller.scrollTop !== 0) failures.push(`${name}: opens scrolled to ${scroller.scrollTop}`);
  const inputs = [...scroller.querySelectorAll("input, button")];
  for (const input of [...inputs, ...inputs.toReversed()]) {
    focusIn(input);
    checkClearOfFades(input.closest(".rp-control"), region, name, failures);
  }
  const middleInput = inputs[Math.floor(inputs.length / 2)];
  await checkPress(middleInput, region, name, failures);
  checkFocusAfterPressesWithoutRelease(middleInput, region, name, failures);
  overlay.querySelector(".actions button").click();
  await nextFrame();
}

async function checkLiveOverlays(page, triggers, width, failures) {
  const frame = page.defaultView.frameElement;
  for (const height of [windowHeight, shortWindowHeight]) {
    frame.style.height = `${height}px`;
    for (const trigger of triggers) await checkLiveOverlay(page, trigger, `${width}x${height} ${trigger}`, failures);
  }
  frame.style.height = `${windowHeight}px`;
}

const checkOverlays = (title, variants, triggers) => async (page, width, failures) => {
  checkScrolledSamples(page, title, variants, width, failures);
  await checkLiveOverlays(page, triggers, width, failures);
};

const oneLineFrom = 1280;
const controlsPerSize = {
  S: {
    token: "--control-s",
    count: 5,
    labelBesideFrom: { dense: oneLineFrom, touch: oneLineFrom },
    enlargedLikeField: { picker: ".trigger" },
  },
  XS: {
    token: "--control-xs",
    count: 5,
    labelBesideFrom: { dense: oneLineFrom, touch: oneLineFrom },
    enlargedLikeField: { picker: ".trigger" },
  },
  M: {
    token: "--control-m",
    count: 6,
    labelBesideFrom: { dense: oneLineFrom, touch: 1920 },
    enlargedLikeField: { picker: ".trigger", tabs: ".segmented .track" },
  },
};

function finishTransitions(page) {
  for (const motion of page.getAnimations()) if (motion instanceof page.defaultView.CSSTransition) motion.finish();
}

async function atEachTypeSize(page, check) {
  const root = page.documentElement;
  for (const typeSize of ["100%", "130%", "200%"]) {
    root.style.fontSize = typeSize;
    await layoutSettled(page);
    finishTransitions(page);
    check(typeSize);
  }
  root.style.fontSize = "";
  await layoutSettled(page);
}

const heightOf = (element) => element.getBoundingClientRect().height;

function checkSameHeight(elements, height, name, failures) {
  const heights = elements.map(heightOf);
  if (!heights.every((other) => same(other, height))) failures.push(`${name}: ${heights.join(", ")} high, expected ${height}`);
}

function tapAreaCorners(box) {
  const bounds = box.getBoundingClientRect();
  const reach = getComputedStyle(box, "::before");
  const left = bounds.left + parseFloat(reach.left) + 1;
  const right = bounds.right - parseFloat(reach.right) - 1;
  const top = bounds.top + parseFloat(reach.top) + 1;
  const bottom = bounds.bottom - parseFloat(reach.bottom) - 1;
  return { "top left": [left, top], "top right": [right, top], "bottom left": [left, bottom], "bottom right": [right, bottom] };
}

function checkTapAreaCorners(grid, name, failures) {
  const inertSamples = [...grid.querySelectorAll("[inert]")];
  for (const sample of inertSamples) sample.inert = false;
  for (const [index, box] of grid.querySelectorAll(".rp-field-box").entries()) {
    box.scrollIntoView({ block: "center", behavior: "instant" });
    const missed = Object.entries(tapAreaCorners(box)).filter(([, point]) => box.ownerDocument.elementFromPoint(...point) !== box);
    if (missed.length) {
      failures.push(`${name}: a press misses field box ${index + 1} in its tap area's ${missed.map(([corner]) => corner).join(", ")}`);
    }
  }
  for (const sample of inertSamples) sample.inert = true;
}

function checkOneLine(grid, name, failures) {
  const middles = [...grid.querySelector(".line").children].map((part) => {
    const box = part.getBoundingClientRect();
    return (box.top + box.bottom) / 2;
  });
  if (!middles.every((middle) => same(middle, middles[0]))) failures.push(`${name}: the parts wrap to another line`);
}

function checkEnlargedHeights(grid, enlargedLikeField, name, failures) {
  const field = heightOf(grid.querySelector(".text-input"));
  for (const [part, selector] of Object.entries(enlargedLikeField)) {
    checkSameHeight([...grid.querySelectorAll(selector)], field, `${name}: the ${part} beside the field`, failures);
  }
}

const labelStandsBeside = (grid) => grid.querySelector("table") !== null;

function checkLabelsBeside(page, width, moment, failures) {
  const { density } = page.documentElement.dataset;
  for (const [title, { labelBesideFrom }] of Object.entries(controlsPerSize)) {
    if (width >= labelBesideFrom[density] && !labelStandsBeside(gridTitled(page, title))) {
      failures.push(`${width} Control sizes, ${title} ${moment}: the label "All controls" is not beside the parts`);
    }
  }
}

async function checkControlSizes(page, width, failures) {
  checkLabelsBeside(page, width, "at first", failures);
  for (const [title, { token, count }] of Object.entries(controlsPerSize)) {
    const grid = gridTitled(page, title);
    const name = `${width} Control sizes, ${title}`;
    checkTapAreaCorners(grid, name, failures);
    const controls = [...grid.querySelectorAll(".sample :is(.rp-button, .rp-field-box, .segmented .track)")];
    if (controls.length !== count) throw new Error(`Control sizes, ${title}: expected ${count} controls, found ${controls.length}`);
    const expected = parseFloat(getComputedStyle(page.documentElement).getPropertyValue(token));
    checkSameHeight(controls, expected, `${name}: the controls`, failures);
    if (width >= oneLineFrom) checkOneLine(grid, name, failures);
  }
  await atEachTypeSize(page, (typeSize) => {
    for (const [title, { enlargedLikeField }] of Object.entries(controlsPerSize)) {
      const name = `${width} Control sizes, ${title} at ${typeSize} type`;
      checkEnlargedHeights(gridTitled(page, title), enlargedLikeField, name, failures);
    }
  });
  checkLabelsBeside(page, width, "after enlarged type", failures);
}

function fontFaceRules(page) {
  const rules = [...page.styleSheets].flatMap((sheet) => [...sheet.cssRules]).filter((rule) => rule instanceof page.defaultView.CSSFontFaceRule);
  if (!rules.length) throw new Error("Missing web fonts");
  return rules;
}

function replaceRule(rule, css) {
  const sheet = rule.parentStyleSheet;
  const index = [...sheet.cssRules].indexOf(rule);
  sheet.deleteRule(index);
  sheet.insertRule(css, index);
}

function scaleFonts(page, scale) {
  for (const rule of fontFaceRules(page)) replaceRule(rule, rule.cssText.replace(/\}$/, `size-adjust: ${scale}; }`));
}

const labelPlaces = (page) =>
  Object.keys(controlsPerSize)
    .map((title) => `${title} ${labelStandsBeside(gridTitled(page, title)) ? "beside" : "above"}`)
    .join(", ");

async function checkLateFonts(frame, failures) {
  const width = 1200;
  frame.width = String(width);
  const settled = labelPlaces(await show(frame, "#control-sizes"));
  for (const [standIn, scale] of Object.entries({ narrower: "50%", wider: "300%" })) {
    scaleFonts(await show(frame, "#button"), scale);
    const page = await show(frame, "#control-sizes");
    if (labelPlaces(page) === settled) failures.push(`${width} Control sizes: a ${standIn} font moves no label, so a late web font goes unchecked`);
    scaleFonts(page, "100%");
    await layoutSettled(page);
    const places = labelPlaces(page);
    if (places !== settled) failures.push(`${width} Control sizes, web font after a ${standIn} one: labels ${places}, expected ${settled}`);
  }
}

function checkCentred(top, bottom, box, name, failures) {
  const above = top - box.top;
  const below = box.bottom - bottom;
  if (above < -0.5 || below < -0.5) failures.push(`${name} reaches out of its box: ${above} above, ${below} below`);
  if (!same(above, below)) failures.push(`${name} is not centred in its box: ${above} above, ${below} below`);
}

function checkFieldLabel(labelled, name, failures) {
  const box = labelled.querySelector(".rp-field-box");
  const label = labelled.querySelector(".ai-field-label");
  const value = labelled.querySelector(".rp-bare-input, .ai-field-value");
  const wasEmpty = box.dataset.empty;
  delete box.dataset.empty;
  checkCentred(label.getBoundingClientRect().top, value.getBoundingClientRect().bottom, box.getBoundingClientRect(), `${name} with its value`, failures);
  box.dataset.empty = "true";
  if (!labelled.querySelector(".is-focus")) {
    const alone = label.getBoundingClientRect();
    checkCentred(alone.top, alone.bottom, box.getBoundingClientRect(), `${name} alone`, failures);
  }
  if (wasEmpty === undefined) delete box.dataset.empty;
}

async function checkFieldLabels(page, width, failures) {
  await atEachTypeSize(page, (typeSize) => {
    const context = `${width} Fields at ${typeSize} type`;
    const labels = [...page.querySelectorAll(".sample .ai-labelled")];
    if (!labels.length) throw new Error("Missing fields with their label inside");
    for (const labelled of labels) {
      const { variant } = labelled.closest(".sample").dataset;
      checkFieldLabel(labelled, `${context}: the ${variant} label`, failures);
    }
    const field = heightOf(page.querySelector(".sample .text-input.single"));
    for (const picker of page.querySelectorAll(".sample .trigger")) {
      const value = picker.querySelector(".value");
      const wrappedLines = lineCount(value) - 1;
      const expected = field + wrappedLines * parseFloat(getComputedStyle(value).lineHeight);
      checkSameHeight([picker], expected, `${context}: the picker "${value.textContent}" with its label inside`, failures);
    }
  });
}

const nameInput = (card) => card.querySelector("input.rp-bare-input");
const supportText = (card) => card.querySelector(".support").textContent;

async function enterName(card, value, expectedMessage) {
  const input = nameInput(card);
  const page = input.ownerDocument;
  input.value = value;
  input.dispatchEvent(new page.defaultView.Event("input", { bubbles: true }));
  await layoutSettled(page);
  finishTransitions(page);
  await layoutSettled(page);
  const message = supportText(card);
  if (message !== expectedMessage) throw new Error(`Live fields: "${value}" as Name shows "${message}", expected "${expectedMessage}"`);
}

const liveFieldLooks = { "under the pointer": "is-hover", "in focus": "is-focus" };

async function checkLiveFields(page, width, failures) {
  const card = page.querySelector(".try");
  const fields = [...card.querySelectorAll(".rp-field-box")];
  if (fields.length !== 2) throw new Error(`Live fields: expected Name and Region, found ${fields.length} fields`);
  const nameAtRest = nameInput(card).value;
  const hintAtRest = supportText(card);
  const widthAtRest = {};
  const checkState = (state) =>
    atEachTypeSize(page, (typeSize) => {
      const name = `${width} Live fields ${state} at ${typeSize} type`;
      const widths = fields.map((field) => field.getBoundingClientRect().width);
      const expected = (widthAtRest[typeSize] ??= widths[0]);
      if (!widths.every((fieldWidth) => same(fieldWidth, expected))) failures.push(`${name}: ${widths.join(" and ")} wide, expected ${expected}`);
      checkLiveExampleWidth(page, name, failures);
      checkWholeTexts(card, name, failures);
    });

  await checkState("at rest");
  for (const [state, look] of Object.entries(liveFieldLooks)) {
    for (const field of fields) field.classList.add(look);
    await checkState(state);
    for (const field of fields) field.classList.remove(look);
  }
  await enterName(card, "", "Enter a name");
  await checkState("with Name in error");
  await enterName(card, nameAtRest, hintAtRest);
}

async function checkFields(page, width, failures) {
  await checkFieldLabels(page, width, failures);
  await checkLiveFields(page, width, failures);
}

const middleOf = (element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return (top + bottom) / 2;
};

function roomBesideDetails(row) {
  const content = row.querySelector(".content");
  const details = row.querySelector(".details");
  return contentWidth(content) - details.getBoundingClientRect().width - parseFloat(getComputedStyle(content).columnGap);
}

function checkListRow(row, typeSize, name, failures) {
  const title = row.querySelector(".name");
  const text = title.parentElement;
  const { bottom, left, width } = text.getBoundingClientRect();
  if (title.scrollWidth > title.clientWidth + 1) failures.push(`${name}: the name needs ${title.scrollWidth} and is cut at ${title.clientWidth}`);
  for (const part of row.querySelectorAll(".avatar, .action")) {
    if (!same(middleOf(part), middleOf(text))) failures.push(`${name}: .${part.classList[0]} is not centred on the name and excerpt`);
  }
  const besideName = [...row.querySelectorAll(".status, .time")];
  if (!besideName.length) return;
  const moved = besideName.filter((part) => part.getBoundingClientRect().top >= bottom - 0.5);
  const leastRoom = 4.5 * parseFloat(getComputedStyle(title).fontSize);
  if (moved.length === 0) {
    if (width < leastRoom - 0.5) failures.push(`${name}: the name has ${width} of room, less than ${leastRoom}`);
    return;
  }
  if (typeSize === "100%") failures.push(`${name}: the status or time moves at normal type`);
  const roomBeside = roomBesideDetails(row);
  const neededRoom = Math.max(leastRoom, textLines(title)[0].width);
  if (roomBeside > neededRoom + 0.5) failures.push(`${name}: the status or time moves although the name has ${roomBeside} beside it and needs ${neededRoom}`);
  if (moved.length < besideName.length) failures.push(`${name}: the status and time do not move together`);
  if (!same(moved[0].getBoundingClientRect().left, left)) failures.push(`${name}: the moved line does not start where the name does`);
}

async function checkListRows(page, width, failures) {
  await atEachTypeSize(page, (typeSize) => {
    const rows = page.querySelectorAll("main .list-row");
    if (!rows.length) throw new Error("Missing list rows");
    for (const row of rows) {
      const { variant } = row.closest(".sample")?.dataset ?? {};
      const place = variant ? `frozen ${variant}` : "live";
      checkListRow(row, typeSize, `${width} ${place} row "${row.querySelector(".name").textContent}" at ${typeSize} type`, failures);
    }
  });
}

function brokenWords(root) {
  const page = root.ownerDocument;
  const texts = page.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const broken = [];
  while (texts.nextNode()) {
    const text = texts.currentNode;
    if (!isShown(text.parentElement)) continue;
    for (const { 0: word, index } of text.data.matchAll(/\S+/g)) {
      const range = page.createRange();
      range.setStart(text, index);
      range.setEnd(text, index + word.length);
      if (new Set(Array.from(range.getClientRects(), ({ top }) => Math.round(top))).size > 1) broken.push(word);
    }
  }
  return broken;
}

const railButtonStates = { expanded: "true", collapsed: "false" };

const expandedRailMustFit = (width, typeSize) => width >= 840 || typeSize !== "200%";

function checkRail(example, choice, mustFit, name, failures) {
  const button = example.querySelector("[aria-expanded]");
  const rail = [...example.querySelectorAll(".destination.rail")].some(isShown) ? "expanded" : "collapsed";
  if (!isShown(button)) {
    if (mustFit) failures.push(`${name}: the menu button is missing although the expanded rail fits`);
    if (rail === "expanded") failures.push(`${name}: the rail is expanded without its menu button`);
    return;
  }
  if (rail !== choice) failures.push(`${name}: the rail is ${rail} beside its menu button`);
  if (button.ariaExpanded !== railButtonStates[choice]) failures.push(`${name}: the menu button does not say that the rail is ${choice}`);
}

async function checkNavigationExample(page, width, failures) {
  const example = page.querySelector(".live-navigation");
  const press = async (control) => {
    control.click();
    await layoutSettled(page);
    finishTransitions(page);
    await layoutSettled(page);
  };
  const checkDestinations = async (navigation, checkMore) => {
    for (const label of ["Home", "Library", "People"]) {
      const destination = [...example.querySelectorAll("nav .destination")].find((link) => link.textContent.trim() === label);
      await press(destination);
      await atEachTypeSize(page, (typeSize) => {
        const name = `${width} live navigation, ${navigation}, ${label} at ${typeSize} type`;
        for (const word of brokenWords(example)) failures.push(`${name}: "${word}" breaks inside itself`);
        checkMore?.(typeSize, name);
      });
    }
  };
  const [rail, bar] = example.querySelectorAll("[role='radio']");
  for (const choice of Object.keys(railButtonStates)) {
    await checkDestinations(`${choice} rail`, (typeSize, name) => checkRail(example, choice, expandedRailMustFit(width, typeSize), name, failures));
    await press(example.querySelector("[aria-expanded]"));
  }
  await press(bar);
  await checkDestinations("bar");
  await press(rail);
}

const checksAtEveryWidth = {
  "#list-group": checkListRows,
  "#workbench-list": checkListRows,
  "#top-bar": checkNavigationExample,
  "#control-sizes": checkControlSizes,
  "#field-input-select": checkFields,
  "#progress-bar": checkProgressBars,
  "#dialog": checkOverlays("Scrolled content", scrolledDialogs, ["Long dialog", "Long bottom sheet"]),
  "#choice-sheet": checkOverlays("Scrolled choices", scrolledChoices, ["Model"]),
};

function checkOutlinedEdges(page, hash, failures) {
  const buttons = page.querySelectorAll(".rp-button.outlined:disabled");
  if (!buttons.length) throw new Error(`Missing disabled outlined samples in ${hash}`);
  for (const button of buttons) {
    const control = getComputedStyle(button);
    if (control.borderColor !== "rgba(0, 0, 0, 0)") {
      failures.push(`${hash}: visible button border beneath the disabled edge`);
      return;
    }
    const edge = getComputedStyle(button, "::after");
    if (edge.borderColor !== control.color || edge.opacity !== control.getPropertyValue("--disabled-container-alpha").trim()
      || edge.borderWidth !== control.borderWidth || edge.borderRadius !== control.borderRadius) {
      failures.push(`${hash}: disabled edge differs from the control shape or disabled colour`);
      return;
    }
  }
}

async function checkDetail(page, width, failures) {
  const frame = page.querySelector(".try .frame");
  frame.querySelector(".side button.main").click();
  await nextFrame();
  await nextFrame();
  const detail = frame.querySelector(".detail:not(.empty)");
  const name = detail.querySelector(".name");
  const line = parseFloat(page.defaultView.getComputedStyle(name).lineHeight);
  if (!name.clientWidth || name.clientHeight > Math.ceil(line) || detail.scrollWidth > detail.clientWidth) {
    failures.push(`${width}: ${name.textContent} breaks mid-word or overflows the detail header`);
  }
  detail.scrollTop = detail.scrollHeight;
  if (detail.scrollHeight - detail.scrollTop > detail.clientHeight + 1) {
    failures.push(`${width}: source details clipped without scrolling`);
  }
}

function checkSliders(page, width, failures) {
  const context = `${width} ${page.documentElement.dir || "ltr"}`;
  const missing = new Set(["Set", "Out of range"]);
  for (const sample of page.querySelectorAll(".sample")) {
    const bounds = sample.getBoundingClientRect();
    const cell = sample.parentElement.getBoundingClientRect();
    if (bounds.left < cell.left || bounds.right > cell.right || sample.scrollWidth > sample.clientWidth) {
      failures.push(`${context}: slider exceeds its cell`);
    }
    const slider = sample.querySelector(".ai-slider");
    const header = slider.querySelector(".header").getBoundingClientRect();
    const rail = slider.querySelector("[role='slider']").getBoundingClientRect();
    const gap = parseFloat(page.defaultView.getComputedStyle(slider).rowGap);
    if (Math.abs(rail.top - header.bottom - gap) > 0.5) {
      failures.push(`${context}: header-to-rail spacing ${rail.top - header.bottom} differs from grid gap ${gap}`);
    }
    const bubble = slider.querySelector(".is-pressed .bubble");
    if (!bubble) continue;
    const box = bubble.getBoundingClientRect();
    if (box.width && box.height && bubble.checkVisibility({ checkOpacity: true })) missing.delete(sample.dataset.variant);
    if (box.left < bounds.left || box.right > bounds.right) {
      failures.push(`${context} ${bubble.textContent}: indicator outside sample`);
    }
  }
  for (const variant of missing) failures.push(`${context}: missing ${variant} pressed indicator`);
}
