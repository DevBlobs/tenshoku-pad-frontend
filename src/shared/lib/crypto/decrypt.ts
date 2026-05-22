import * as openpgp from 'openpgp'
import { base64ToUint8Array } from './base64'

export interface ApplicationData {
  position: string
  salary?: string
  url?: string
}

/**
 * Decrypts arbitrary data using AES-256-GCM and OpenPGP for DEK.
 */
export async function decryptData<T>(
  encryptedData: string,
  encryptedDek: string,
  privateKey: openpgp.PrivateKey
): Promise<T> {
  // Validate inputs (handle null, undefined, AND empty strings)
  if (!encryptedData || encryptedData.length === 0) {
    throw new Error('Encrypted data is empty')
  }

  if (!encryptedDek || encryptedDek.length === 0) {
    throw new Error('Encrypted DEK is empty - this data may not be properly encrypted')
  }

  // Debug: Log encrypted DEK info (safely)
  console.log('Decrypting DEK:', {
    length: encryptedDek.length,
    startsWith: encryptedDek.substring(0, 30),
    hasPgpHeaders: encryptedDek.includes('-----BEGIN PGP'),
    looksLikeBase64: /^[A-Za-z0-9+/=]+$/.test(encryptedDek.substring(0, 100)),
  })

  // 1. Decrypt DEK via openpgp
  const message = await openpgp.readMessage({ armoredMessage: encryptedDek })
  const { data: dekData } = await openpgp.decrypt({
    message,
    decryptionKeys: privateKey,
    format: 'binary',
  })

  const dek = new Uint8Array(dekData as Uint8Array)

  // 2. Decrypt AES payload (format: {iv}:{ciphertext})
  const [ivBase64, ciphertextBase64] = encryptedData.split(':')
  const iv = new Uint8Array(base64ToUint8Array(ivBase64))
  const ciphertext = new Uint8Array(base64ToUint8Array(ciphertextBase64))

  // 3. Import the DEK for AES-GCM decryption
  const key = await crypto.subtle.importKey('raw', dek, 'AES-GCM', false, ['decrypt'])
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  const jsonStr = new TextDecoder().decode(decrypted)

  // 4. Return parsed JSON
  return JSON.parse(jsonStr)
}

export async function decryptApplication(
  encryptedData: string,
  encryptedDek: string,
  privateKey: openpgp.PrivateKey
): Promise<ApplicationData> {
  return decryptData<ApplicationData>(encryptedData, encryptedDek, privateKey)
}
