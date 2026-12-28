/** Two fixes our OCR needs on a phone photo (2026-12-28). In the trial a tilt of only 2.5° left most
 * fields empty, and straightening the photo brought them back. */

const MAX_TILT = 10

function luminance(image: ImageData): Uint8ClampedArray {
  const { data } = image
  const out = new Uint8ClampedArray(data.length / 4)
  for (let i = 0, p = 0; i < out.length; i++, p += 4) {
    out[i] = 0.299 * data[p]! + 0.587 * data[p + 1]! + 0.114 * data[p + 2]!
  }
  return out
}

/** Points darker than what is around them — the writing, whatever the light is like. */
function inkPoints(gray: Uint8ClampedArray, width: number, height: number): Int16Array {
  const sums = new Float64Array((width + 1) * (height + 1))
  for (let y = 0; y < height; y++) {
    let row = 0
    for (let x = 0; x < width; x++) {
      row += gray[y * width + x]!
      sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1]! + row
    }
  }
  const radius = 12
  const points: number[] = []
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius)
    const y1 = Math.min(height, y + radius + 1)
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - radius)
      const x1 = Math.min(width, x + radius + 1)
      const w = width + 1
      const sum = sums[y1 * w + x1]! - sums[y0 * w + x1]! - sums[y1 * w + x0]! + sums[y0 * w + x0]!
      if (gray[y * width + x]! < (0.85 * sum) / ((y1 - y0) * (x1 - x0))) points.push(x, y)
    }
  }
  return Int16Array.from(points)
}

/** How sharply the writing falls into rows when the page is turned back by this many degrees. */
function rowSharpness(points: Int16Array, width: number, height: number, degrees: number): number {
  const sin = Math.sin((degrees * Math.PI) / 180)
  const cos = Math.cos((degrees * Math.PI) / 180)
  const offset = Math.ceil(width * Math.abs(sin)) + 1
  const rows = new Float64Array(height + 2 * offset + 2)
  for (let i = 0; i < points.length; i += 2) {
    rows[Math.round(points[i + 1]! * cos - points[i]! * sin) + offset]!++
  }
  let score = 0
  for (let i = 1; i < rows.length; i++) score += (rows[i]! - rows[i - 1]!) ** 2
  return score
}

/** The page's tilt in degrees, clockwise; 0 when there is none, or no clear rows of writing. */
export function findTilt(image: ImageData): number {
  const { width, height } = image
  const points = inkPoints(luminance(image), width, height)
  if (points.length < 400) return 0

  const straight = rowSharpness(points, width, height, 0)
  let best = 0
  let bestScore = straight
  const tryAngle = (angle: number) => {
    const score = rowSharpness(points, width, height, angle)
    if (score > bestScore) {
      best = angle
      bestScore = score
    }
  }
  for (let angle = -MAX_TILT; angle <= MAX_TILT; angle += 0.5) tryAngle(angle)
  const coarse = best
  for (let step = -4; step <= 4; step++) tryAngle(coarse + step / 10)
  return Math.abs(best) >= 0.2 && bestScore > straight * 1.05 ? best : 0
}

/** Brightens the shaded parts of the page, in place. Limited, so a dark coloured column stays dark
 * and the white writing on it stays readable. */
export function evenLight(image: ImageData): void {
  const { data, width, height } = image
  const gray = luminance(image)
  const block = Math.max(16, Math.round(Math.max(width, height) / 40))
  const cols = Math.ceil(width / block)
  const rows = Math.ceil(height / block)
  const sums = new Float64Array(cols * rows)
  const counts = new Float64Array(cols * rows)
  for (let y = 0; y < height; y++) {
    const r = Math.floor(y / block) * cols
    for (let x = 0; x < width; x++) {
      const b = r + Math.floor(x / block)
      sums[b]! += gray[y * width + x]!
      counts[b]!++
    }
  }
  const light = sums.map((sum, i) => sum / counts[i]!)

  const at = (c: number, r: number) =>
    light[Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, c))]!
  for (let y = 0; y < height; y++) {
    const fy = (y + 0.5) / block - 0.5
    const r = Math.floor(fy)
    const ty = fy - r
    for (let x = 0; x < width; x++) {
      const fx = (x + 0.5) / block - 0.5
      const c = Math.floor(fx)
      const tx = fx - c
      const around =
        (at(c, r) * (1 - tx) + at(c + 1, r) * tx) * (1 - ty) +
        (at(c, r + 1) * (1 - tx) + at(c + 1, r + 1) * tx) * ty
      const gain = Math.min(1.8, Math.max(1, 235 / Math.max(1, around)))
      const p = (y * width + x) * 4
      data[p]! *= gain
      data[p + 1]! *= gain
      data[p + 2]! *= gain
    }
  }
}
