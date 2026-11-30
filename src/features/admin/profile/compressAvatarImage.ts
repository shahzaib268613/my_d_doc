const MAX_BYTES = 400 * 1024
const MAX_EDGE = 512
const JPEG_QUALITY = 0.85

export const AVATAR_IMAGE_ACCEPT =
  'image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif'

export const AVATAR_IMAGE_HINT =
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

export function getAvatarImageValidationError(file: File): string | null {
  const mime = file.type.toLowerCase()
  const extension = fileExtension(file)
  const mimeOk = mime === 'image/jpg' || ALLOWED_MIME_TYPES.has(mime)
  const extensionOk = ALLOWED_EXTENSIONS.has(extension)

  if (!mimeOk && !extensionOk) return AVATAR_IMAGE_HINT
  if (file.size > 8 * 1024 * 1024) {
    return 'Image is too large. Please use a file under 8 MB.'
  }
  return null
}

/** Compress a square-friendly profile avatar to a data URL. */
export async function compressAvatarImage(file: File): Promise<string> {
  const validationError = getAvatarImageValidationError(file)
  if (validationError) throw new Error(validationError)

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

  let dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY)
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
