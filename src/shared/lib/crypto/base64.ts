/**
 * Safely converts Uint8Array to base64 string.
 * Handles large arrays by chunking to avoid call stack overflow.
 *
 * @param u8 - The Uint8Array to convert
 * @returns Base64-encoded string
 */
export function uint8ToBase64(u8: Uint8Array): string {
  let binary = ''
  const chunkSize = 0x8000 // 32KB chunks
  for (let i = 0; i < u8.length; i += chunkSize) {
    binary += String.fromCharCode(...u8.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

/**
 * Safely converts base64 string to Uint8Array.
 *
 * @param base64 - The base64-encoded string
 * @returns Uint8Array
 */
export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}
