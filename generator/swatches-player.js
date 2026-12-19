const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const notice = document.getElementById("reduced-motion-notice");
const rows = [...document.querySelectorAll("[data-motion]")];
const running = new Map();

function animate(row) {
  const { opacity = [0, 1], ...timing } = JSON.parse(row.dataset.animation);
  const dot = row.querySelector(".dot");
  if (!dot) return row.querySelector(".target").animate({ opacity }, timing);
  const distance = row.querySelector(".track").clientWidth - dot.offsetWidth;
  return dot.animate({ transform: ["translateX(0)", `translateX(${distance}px)`] }, timing);
}

function showFinal(row) {
  row.classList.add("final");
  const animation = running.get(row);
  running.delete(row);
  animation?.cancel();
}

async function play(row) {
  if (reducedMotion.matches || running.has(row)) return;
  row.classList.remove("final");
  const animation = animate(row);
  running.set(row, animation);
  row.querySelector("button").textContent = `Replay ${row.dataset.name}`;
  try {
    await animation.finished;
  } catch (error) {
    if (error.name !== "AbortError" || running.get(row) === animation) throw error;
  } finally {
    if (running.get(row) === animation) showFinal(row);
  }
}

function applyReducedMotion() {
  notice.hidden = !reducedMotion.matches;
  for (const row of rows) {
    row.querySelector("button").setAttribute("aria-disabled", String(reducedMotion.matches));
    if (reducedMotion.matches) showFinal(row);
  }
}

for (const row of rows) {
  row.classList.remove("final");
  const button = row.querySelector("button");
  button.hidden = false;
  button.addEventListener("click", () => play(row));
}
reducedMotion.addEventListener("change", applyReducedMotion);
applyReducedMotion();
