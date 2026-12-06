// One sRGB channel (0-255) as WCAG 2.x linear light.
const linear = (channel: number): number => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const relativeLuminance = ([red, green, blue]: number[]): number =>
  0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)

// `#RRGGBB` or `#RRGGBBAA` as [red, green, blue, alpha], each 0-255; no alpha is opaque.
const channels = (hex: string): number[] =>
  [1, 3, 5, 7].map((at) => Number.parseInt(hex.slice(at, at + 2) || 'FF', 16))

/**
 * The WCAG 2.x contrast ratio of two hex colors, from 1 to 21. A `#RRGGBBAA` foreground is
 * painted over the background first, as a browser paints it; the background is read as opaque.
 * @param foreground - `#RRGGBB` or `#RRGGBBAA`, e.g. a text or border color
 * @param background - `#RRGGBB`, the surface it sits on
 * @example contrastRatio('#FFFFFF', '#000000') // 21
 */
export const contrastRatio = (foreground: string, background: string): number => {
  const surface = channels(background)
  const [red, green, blue, opacity] = channels(foreground)
  const painted = [red, green, blue].map(
    (channel, at) => (channel * opacity + surface[at] * (255 - opacity)) / 255
  )
  const [lighter, darker] = [relativeLuminance(painted), relativeLuminance(surface)].sort(
    (first, second) => second - first
  )
  return (lighter + 0.05) / (darker + 0.05)
}
