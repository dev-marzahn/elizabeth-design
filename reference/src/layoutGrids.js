import { inputTextWidth, layoutSettled, linesOfText } from "./layoutMeasures.js";

const arrangements = { table: "in a table", pairs: "two to a row", single: "one to a row" };

function shownLayout(grid) {
  if (grid.querySelector("table")) return "table";
  return grid.querySelector(".states").matches(".pairs") ? "pairs" : "single";
}

function roomierLayouts(grid) {
  const shown = shownLayout(grid);
  if (shown === "table") return [];
  const oneState = grid.querySelector(".states").children.length === 1;
  return shown === "pairs" || oneState ? ["table"] : ["table", "pairs"];
}

const isWithin = (inside, room) => inside.left >= room.left - 0.5 && inside.right <= room.right + 0.5;

function contentFits(element, room) {
  return [...element.childNodes].every((child) => {
    if (child.nodeType === Node.TEXT_NODE) return linesOfText(child).every((line) => isWithin(line, room));
    return child.nodeType !== Node.ELEMENT_NODE || elementFits(child, room);
  });
}

function elementFits(element, room) {
  if (element.matches(".rp-visually-hidden")) return true;
  const box = element.getBoundingClientRect();
  if (box.width && !isWithin(box, room)) return false;
  if (element.matches(".rp-scroll-x")) return true;
  if (element.matches("input.rp-bare-input")) return inputTextWidth(element) <= element.clientWidth + 1;
  return contentFits(element, getComputedStyle(element).overflowX === "visible" ? room : box);
}

function samplesFit(grid) {
  const area = grid.getBoundingClientRect();
  const nameFits = (name) => contentFits(name, name.getBoundingClientRect());
  const sampleFits = (sample) => {
    const box = sample.getBoundingClientRect();
    return isWithin(box, area) && isWithin(box, sample.parentElement.getBoundingClientRect()) && contentFits(sample, box);
  };
  return [...grid.querySelectorAll(".state")].every(nameFits) && [...grid.querySelectorAll(".sample")].every(sampleFits);
}

const emptyCells = ".size :is(.state, .sample > *) { display: none !important; }";
const tableTooWide = ".size .table .sample { inline-size: 100vw !important; }";
const stylesThatLeaveRoomOnlyFor = { table: emptyCells, pairs: emptyCells + tableTooWide };

function announceLateFont(page) {
  page.fonts.dispatchEvent(new page.defaultView.Event("loading"));
  return layoutSettled(page);
}

async function drawGridsAnew(page, layout) {
  const style = page.createElement("style");
  style.textContent = stylesThatLeaveRoomOnlyFor[layout];
  page.head.append(style);
  await announceLateFont(page);
  style.remove();
}

function layoutFault(grid, shown, roomier) {
  if (shownLayout(grid) !== roomier) return `doesn't change to stand ${arrangements[roomier]} after a late font, even with empty cells`;
  return samplesFit(grid) ? `stands ${arrangements[shown]} although its samples fit ${arrangements[roomier]}` : "";
}

export async function checkGridLayouts(page, name, failures) {
  const grids = Array.from(page.querySelectorAll(".size"), (grid) => ({ grid, shown: shownLayout(grid), roomier: roomierLayouts(grid) }))
    .filter(({ roomier }) => roomier.length);
  if (!grids.length) return;
  const faults = new Map();
  for (const layout of ["table", "pairs"]) {
    const candidates = grids.filter(({ grid, roomier }) => roomier.includes(layout) && !faults.has(grid));
    if (!candidates.length) continue;
    await drawGridsAnew(page, layout);
    for (const { grid, shown } of candidates) {
      const fault = layoutFault(grid, shown, layout);
      if (fault) faults.set(grid, fault);
    }
  }
  for (const [grid, fault] of faults) failures.push(`${name}: the grid "${grid.querySelector(".title").textContent}" ${fault}`);
  await announceLateFont(page);
}
