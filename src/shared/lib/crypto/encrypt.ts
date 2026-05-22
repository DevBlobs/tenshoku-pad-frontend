import * as openpgp from 'openpgp'
import {uint8ToBase64} from './base64'

export interface ApplicationData {
  position: string
  salary?: string
  url?: string
}

/**
 * Generates a random 256-bit Data Encryption Key (DEK).
 *
 * @returns Uint8Array - 32 bytes (256 bits) of random data
 */
export function generateDek(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32))
}

/**
 * Encrypts arbitrary data using AES-256-GCM.
 *
 * @param data - Data to encrypt
 * @param dek - Data Encryption Key (256-bit)
 * @returns Promise<string> - Base64-encoded format: "{iv}:{ciphertext}"
 */
export async function encryptData(data: unknown, dek: Uint8Array): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const jsonStr = JSON.stringify(data)
  const plaintext = new TextEncoder().encode(jsonStr)
  const key = await crypto.subtle.importKey('raw', dek as BufferSource, 'AES-GCM', false, ['encrypt'])
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext
  )
  const ivBase64 = uint8ToBase64(iv)
  const ciphertextUint8 = new Uint8Array(ciphertext)
  const ciphertextBase64 = uint8ToBase64(ciphertextUint8)
  return `${ivBase64}:${ciphertextBase64}`
}

/**
 * Encrypts application data using AES-256-GCM.
 *
 * @param data - Application data to encrypt (position, salary, url)
 * @param dek - Data Encryption Key (256-bit)
 * @returns Promise<string> - Base64-encoded format: "{iv}:{ciphertext}"
 */
export async function encryptApplicationData(data: ApplicationData, dek: Uint8Array): Promise<string> {
  return encryptData(data, dek)
}

/**
 * Encrypts a Data Encryption Key (DEK) with the user's public PGP key.
 *
 * @param dek - Data Encryption Key (256-bit)
 * @param publicKey - User's public PGP key (armored format or Key object)
 * @returns Promise<string> - Armored PGP message containing encrypted DEK
 */
export async function encryptDekWithPublicKey(
  dek: Uint8Array, 
  publicKey: string | openpgp.PublicKey
): Promise<string> {
  // 1. Parse the armored public key if it's a string
  const key = typeof publicKey === 'string' 
    ? await openpgp.readKey({ armoredKey: publicKey })
    : publicKey

  // 2. Encrypt the DEK with the public key
  return await openpgp.encrypt({
    message: await openpgp.createMessage({binary: dek}),
    encryptionKeys: key,
  })
}
