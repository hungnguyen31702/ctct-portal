// Payload can report a phone recording as audio/x-m4a, audio/mp4 or a generic MIME.
export function isAudio(file: unknown): file is { url: string } {
  if (
    !file ||
    typeof file !== 'object' ||
    !('url' in file) ||
    typeof file.url !== 'string' ||
    !file.url.trim()
  )
    return false
  const mime =
    'mimeType' in file && typeof file.mimeType === 'string'
      ? file.mimeType.split(';')[0].trim().toLowerCase()
      : ''
  return mime.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|opus|flac)(?:$|[?#])/i.test(file.url)
}
export { isAudio as isMP3 }
