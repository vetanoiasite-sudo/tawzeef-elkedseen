import { evenLight, findTilt } from './cleanPhoto'

/** Gets a CV photo ready for our OCR (2026-12-28): straightened, evenly lit and made smaller — only
 * the copy sent for reading; the CV document itself is uploaded as it is. A PDF is sent unchanged. */
const MAX_SIDE = 2400
const LIMIT = 3 * 1024 * 1024

function draw(source: CanvasImageSource, width: number, height: number, degrees = 0) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingQuality = 'high'
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate((degrees * Math.PI) / 180)
  context.drawImage(source, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height)
  return { canvas, context, pixels: () => context.getImageData(0, 0, canvas.width, canvas.height) }
}

export async function prepareCvFile(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file

  try {
    const longest = Math.max(bitmap.width, bitmap.height)
    const small = Math.min(1, 1000 / longest)
    const preview = draw(bitmap, bitmap.width * small, bitmap.height * small)
    const tilt = preview ? findTilt(preview.pixels()) : 0

    const scale = Math.min(1, MAX_SIDE / longest)
    const page = draw(bitmap, bitmap.width * scale, bitmap.height * scale, -tilt)
    if (!page) return file
    const pixels = page.pixels()
    evenLight(pixels)
    page.context.putImageData(pixels, 0, 0)

    for (const quality of [0.88, 0.7]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        page.canvas.toBlob(resolve, 'image/jpeg', quality),
      )
      if (blob && blob.size <= LIMIT) return new File([blob], 'cv.jpg', { type: 'image/jpeg' })
    }
    return file
  } catch {
    // Too little memory on an old phone, say: the photo as it is still has a chance.
    return file
  } finally {
    bitmap.close()
  }
}
