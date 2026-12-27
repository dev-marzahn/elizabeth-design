import { atEachTypeSize, atTypeSizes, contentWidth, heightOf, layoutSettled, nextFrame, same, textLines } from "./layoutMeasures.js";

const middleOf = (element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return (top + bottom) / 2;
};

function roomBesideDetails(row) {
  const content = row.querySelector(".content");
  const details = row.querySelector(".details");
  return contentWidth(content) - details.getBoundingClientRect().width - parseFloat(getComputedStyle(content).columnGap);
}

function sizeToken(page, name) {
  const size = parseFloat(getComputedStyle(page.documentElement).getPropertyValue(name));
  if (Number.isNaN(size)) throw new Error(`Missing size token ${name}`);
  return size;
}

const leastRowHeight = (page) => sizeToken(page, "--list-row");
const heightAround = (part) => heightOf(part) + 2 * sizeToken(part.ownerDocument, "--space-6");
const openRowHeight = (row) => Math.max(leastRowHeight(row.ownerDocument), heightAround(row.querySelector(".content")));

function movedDetails(row) {
  const { bottom } = row.querySelector(".words").getBoundingClientRect();
  return [...row.querySelectorAll(".status, .time")].filter((part) => part.getBoundingClientRect().top >= bottom - 0.5);
}

function checkListRow(row, typeSize, name, failures) {
  const title = row.querySelector(".name");
  const words = row.querySelector(".words");
  const { left, width } = words.getBoundingClientRect();
  if (title.scrollWidth > title.clientWidth + 1) failures.push(`${name}: the name needs ${title.scrollWidth} and is cut at ${title.clientWidth}`);
  for (const part of row.querySelectorAll(".avatar, .action")) {
    if (!same(middleOf(part), middleOf(words))) failures.push(`${name}: .${part.classList[0]} is not centred on the name and excerpt`);
  }
  const expectedHeight = openRowHeight(row);
  if (!same(heightOf(row), expectedHeight)) failures.push(`${name}: the row is ${heightOf(row)} high, expected ${expectedHeight}`);
  const besideName = [...row.querySelectorAll(".status, .time")];
  if (!besideName.length) return;
  const moved = movedDetails(row);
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

export async function checkListRows(page, width, failures) {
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

async function checkMovedLineUsesSpareRoom(page, width, failures) {
  const row = page.querySelector(".live-list .list-row:has(.status):has(.time)");
  if (!row) throw new Error("Live list: no row with a status and a time");
  row.style.inlineSize = "60%";
  await atTypeSizes(page, ["90%"], (typeSize) => {
    if (heightAround(row.querySelector(".words")) >= leastRowHeight(page)) throw new Error("Live list: the narrow row has no spare room above and below its words");
    if (!movedDetails(row).length) throw new Error("Live list: the status and time of the narrow row do not move");
    checkListRow(row, typeSize, `${width} narrow live row at ${typeSize} type`, failures);
  });
  row.style.inlineSize = "";
}

async function liveListAtRest(scroller) {
  const framesAtRest = 10;
  const deadline = performance.now() + 10_000;
  let still = 0;
  while (still < framesAtRest) {
    if (performance.now() > deadline) throw new Error("Live list: still moving after 10 seconds");
    const before = scroller.scrollTop;
    await nextFrame();
    const moving = scroller.scrollTop !== before || scroller.getAnimations({ subtree: true }).length > 0;
    still = moving ? 0 : still + 1;
  }
}

async function addSource(example) {
  const rows = () => [...example.querySelectorAll("[data-row]")];
  const before = new Set(rows());
  example.querySelector(".add-button").click();
  await nextFrame();
  const added = rows().find((row) => !before.has(row));
  if (!added) throw new Error("Live list: no row appears after adding a source");
  return added;
}

async function checkAddedRows(page, width, failures) {
  const example = page.querySelector(".live-list");
  const scroller = example.querySelector(".scroller");
  const restoreStartingRows = async () => {
    page.querySelector(".try .replay").click();
    await liveListAtRest(scroller);
  };
  await atEachTypeSize(page, async (typeSize) => {
    await restoreStartingRows();
    for (const place of ["end", "start", "end"]) {
      scroller.scrollTop = place === "end" ? scroller.scrollHeight : 0;
      await layoutSettled(page);
      const added = await addSource(example);
      await liveListAtRest(scroller);
      const name = `${width} live list at ${typeSize} type: "${added.querySelector(".name").textContent}", added from the ${place} of the list,`;
      const row = added.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      const openHeight = openRowHeight(added);
      if (!same(row.height, openHeight)) failures.push(`${name} is ${row.height} high, expected ${openHeight}`);
      const hidden = Math.max(view.top - row.top, row.bottom - view.bottom);
      if (hidden > 1) failures.push(`${name} has ${hidden} out of view`);
    }
  });
  await restoreStartingRows();
}

export async function checkLists(page, width, failures) {
  await checkListRows(page, width, failures);
  await checkMovedLineUsesSpareRoom(page, width, failures);
  await checkAddedRows(page, width, failures);
}
