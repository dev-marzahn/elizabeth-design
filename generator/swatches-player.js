const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const notice = document.getElementById("reduced-motion-notice");
const rows = [...document.querySelectorAll("[data-motion]")];
const running = new Map();

function animate(row) {
  const data = row.dataset;
  const dot = row.querySelector(".dot");
  const target = row.querySelector(".target");
  const distance = dot ? row.querySelector(".track").clientWidth - dot.offsetWidth : 0;
  const at = (progress) => ({ transform: `translateX(${distance * progress}px)` });
  const duration = Number(data.duration);
  switch (data.motion) {
    case "tween":
      return dot.animate([at(0), at(1)], { duration, easing: data.easing });
    case "path":
      return dot.animate([
        { ...at(0), offset: 0, easing: data.easingStart },
        { ...at(Number(data.jointY)), offset: Number(data.jointX), easing: data.easingEnd },
        { ...at(1), offset: 1 },
      ], duration);
    case "spring": {
      const { frames, interval } = JSON.parse(data.samples);
      const scale = dot ? distance : 1;
      const settled = frames.findIndex(([, bound], i) => i > 0 && bound * scale < Number(data.settle));
      const end = settled < 0 ? frames.length - 1 : settled;
      const keyframes = frames.slice(0, end + 1).map(([position], index) => {
        const progress = index === end ? 1 : position;
        if (dot) return at(progress);
        return { opacity: data.effect === "fade-in" ? progress : 1 - progress };
      });
      return (dot ?? target).animate(keyframes, end * interval);
    }
    case "delay":
    case "feedback":
    case "cursor": {
      const { opacity, ...timing } = JSON.parse(data.animation);
      return target.animate({ opacity }, timing);
    }
    default:
      throw new Error(`Unknown motion: ${data.motion}`);
  }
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
