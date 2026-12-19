const samplesPerSecond = 120;
const maxSeconds = 10;

function response(ratio: number, time: number) {
  if (ratio === 1) {
    const remaining = Math.exp(-time) * (1 + time);
    return { remaining, bound: remaining };
  }
  if (ratio > 1) {
    const fast = ratio + Math.sqrt(ratio * ratio - 1);
    const slow = 1 / fast;
    const remaining = (fast * Math.exp(-slow * time) - slow * Math.exp(-fast * time)) / (fast - slow);
    return { remaining, bound: remaining };
  }
  const frequency = Math.sqrt(1 - ratio * ratio);
  const phase = frequency * time;
  const decay = Math.exp(-ratio * time);
  const remaining = decay * (Math.cos(phase) + ratio / frequency * Math.sin(phase));
  return { remaining, bound: decay / frequency };
}

export function springSamples(ratio: number, stiffness: number, threshold: number, distance: number) {
  const step = Math.sqrt(stiffness) / samplesPerSecond;
  const frames = [];
  for (let i = 0; i <= samplesPerSecond * maxSeconds; i++) {
    const { remaining, bound } = response(ratio, i * step);
    const position = Number((1 - remaining).toFixed(9));
    const sampleBound = Number(bound.toFixed(9));
    frames.push([position, sampleBound] as const);
    if (i > 0 && bound * distance < threshold) return { frames, interval: 1000 / samplesPerSecond };
  }
  throw new Error(`Spring ${ratio}/${stiffness} does not settle within ${maxSeconds} seconds`);
}
