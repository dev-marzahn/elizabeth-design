export function byte(channel: number): number {
  return Math.round(channel * 255);
}

export function toEightBit(channel: number): number {
  return byte(channel) / 255;
}

export function toLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}
