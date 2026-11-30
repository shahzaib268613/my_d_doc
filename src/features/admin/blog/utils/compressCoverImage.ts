const MAX_BYTES = 1.5 * 1024 * 1024
const MAX_EDGE = 1600
const JPEG_QUALITY = 0.82

export const COVER_IMAGE_ACCEPT =
  'image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif'

export const COVER_IMAGE_HINT =
  'Only JPG, JPEG, PNG, WEBP, or GIF images are allowed.'

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

function fileExtension(file: File): string {
  const name = file.name.toLowerCase()
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot) : ''
}

/** Returns null when the file is an allowed image type. */
export function getCoverImageValidationError(file: File): string | null {
  const mime = file.type.toLowerCase()
  const extension = fileExtension(file)
  const mimeOk = mime === 'image/jpg' || ALLOWED_MIME_TYPES.has(mime)
  const extensionOk = ALLOWED_EXTENSIONS.has(extension)

  if (!mimeOk && !extensionOk) {
    return COVER_IMAGE_HINT
  }
  if (file.size > 12 * 1024 * 1024) {
    return 'Image is too large. Please use a file under 12 MB.'
  }
  return null
}

/**
 * Resize/compress a cover image so the JSON payload stays under the API body limit.
 * Returns a JPEG (or PNG if transparency) data URL.
 */
export async function compressCoverImage(file: File): Promise<string> {
  const validationError = getCoverImageValidationError(file)
  if (validationError) {
    throw new Error(validationError)
  }

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    throw new Error('Could not process image')
  }
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const mime = file.type.toLowerCase()
  const preferPng = mime === 'image/png' || mime === 'image/webp'
  let dataUrl = canvas.toDataURL(preferPng ? 'image/png' : 'image/jpeg', JPEG_QUALITY)

  if (dataUrl.length > MAX_BYTES * 1.37) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.7)
  }
  if (dataUrl.length > MAX_BYTES * 1.37) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.55)
  }
  if (dataUrl.length > MAX_BYTES * 1.37) {
    throw new Error('Image is still too large after compression. Try a smaller image.')
  }

  return dataUrl
}
