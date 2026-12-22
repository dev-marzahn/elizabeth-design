const nextFrame = () => new Promise(requestAnimationFrame);

async function show(frame, hash) {
  const page = frame.contentWindow;
  if (page.location.hash !== hash) {
    const changed = new Promise((resolve) => page.addEventListener("hashchange", resolve, { once: true }));
    page.location.replace(hash);
    await changed;
  }
  await nextFrame();
  if (page.document.querySelector("main h2")?.id !== hash.slice(1)) throw new Error(`Missing entry ${hash}`);
  await page.document.fonts.ready;
  await nextFrame();
  await nextFrame();
  return page.document;
}

export async function checkLayout() {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;inset:0;height:800px;border:0";
  frame.src = "/#workbench-list";
  const loaded = new Promise((resolve) => frame.onload = resolve);
  document.body.append(frame);
  const failures = [];
  try {
    await loaded;
    const fine = frame.contentWindow.matchMedia("(pointer: fine)").matches;
    if (!fine) console.warn("Skipping fine-pointer dense coverage; testing touch layout instead");
    const catalogueWidths = [840, 1280, 1920];
    const detailOnlyWidths = [860, 920];
    const phoneWidth = 390;
    frame.width = String(phoneWidth);
    const progressOnPhone = await show(frame, "#progress-bar");
    checkPageWidth(progressOnPhone, phoneWidth, "#progress-bar", failures);
    checkProgressBars(progressOnPhone, phoneWidth, failures);
    for (const width of [...catalogueWidths, ...detailOnlyWidths]) {
      frame.width = String(width);
      const workbench = await show(frame, "#workbench-list");
      if (fine && workbench.documentElement.dataset.density !== "dense") throw new Error(`${width}: expected dense layout`);
      await checkDetail(workbench, width, failures);
      if (detailOnlyWidths.includes(width)) continue;
      const links = Array.from(workbench.querySelectorAll("nav a"), (link) => link.hash);
      if (!links.includes("#slider")) throw new Error("Missing catalogue links");
      for (const hash of links) {
        const page = await show(frame, hash);
        const root = page.documentElement;
        checkPageWidth(page, width, hash, failures);
        if (hash === "#button" || hash === "#icon-button") checkOutlinedEdges(page, hash, failures);
        if (hash === "#progress-bar") checkProgressBars(page, width, failures);
        if (hash === "#slider") {
          checkSliders(page, width, failures);
          root.dir = "rtl";
          checkSliders(page, width, failures);
          root.dir = "ltr";
        }
      }
    }
  } finally {
    frame.remove();
  }
  if (failures.length) throw new Error(failures.join("\n"));
}

function checkPageWidth(page, width, hash, failures) {
  const root = page.documentElement;
  if (root.scrollWidth > root.clientWidth) failures.push(`${width} ${hash}: horizontal page scroll`);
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
