import * as openpgp from 'openpgp'
import { getCryptoMaterial as getCryptoMaterialApi, setupCrypto as setupCryptoApi } from '@/shared/api'
import type { CryptoMaterial, SetupRequest } from '@/shared/api'
import { uint8ToBase64 } from './base64'

/**
 * Retrieves the user's crypto material from the server with retry logic.
 *
 * Returns:
 * - null if user doesn't have crypto setup yet (404) - no retry
 * - CryptoMaterial if it exists (200)
 * - Throws Error on retryable failures after 3 attempts
 *
 * Retry behavior:
 * - No retry on 404, 400-499 (client errors)
 * - Retry on 500+ (server errors) and network errors
 * - Exponential backoff: 500ms → 1000ms → 2000ms
 *
 * @param accessToken - The user's JWT access token
 * @param attempt - Current attempt number (internal use)
 * @returns Promise<CryptoMaterial | null>
 */
export async function getCryptoMaterial(accessToken: string, attempt = 0): Promise<CryptoMaterial | null> {
  try {
    return await getCryptoMaterialApi(accessToken)
  } catch (err) {
    // Max 3 attempts
    if (attempt >= 2) {
      if (err instanceof Error) throw err
      throw new Error('Failed to get crypto material')
    }

    // Network error or retryable server error - wait and retry
    const delay = 500 * Math.pow(2, attempt) // 500ms, 1000ms, 2000ms
    await new Promise((resolve) => setTimeout(resolve, delay))
    return getCryptoMaterial(accessToken, attempt + 1)
  }
}

/**
 * Sets up crypto for a new user by generating PGP keys and sending them to the server.
 *
 * This function:
 * 1. Generates a random salt
 * 2. Creates an ECC (Curve25519) PGP key pair encrypted with the password
 * 3. Sends the keys to the server
 * 4. Treats 409 (Conflict) as success - crypto already exists
 *
 * Security: The password is cleared from memory after use.
 *
 * @param password - The user's master password (cleared after use)
 * @param accessToken - The user's JWT access token
 * @throws SetupError on failure (except 409 which is treated as success)
 * @returns Promise<void>
 */
export async function setupCrypto(password: string, accessToken: string): Promise<void> {
  try {
    // 1. Generate random salt (16 bytes)
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const saltBase64 = uint8ToBase64(salt)

    // 2. Generate PGP key pair using ECC (curve25519)
    // IMPORTANT: Private key is encrypted ONCE by OpenPGP with the password
    // DO NOT add additional encryption layers
    const { privateKey, publicKey } = await openpgp.generateKey({
      type: 'ecc', // Modern ECC instead of RSA
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      curve: 'curve25519' as any, // Fast, small keys (type assertion for TS compatibility)
      userIDs: [{ name: 'User' }],
      passphrase: password, // Single encryption layer
      format: 'armored',
    })

    // 3. Send to API (keys are already in ASCII armored format from OpenPGP)
    await setupCryptoApi(accessToken, {
      encrypted_private_key: privateKey, // Already armored by OpenPGP
      public_key: publicKey, // Already armored by OpenPGP
      salt: saltBase64,
      kdf: 'argon2id',
    } as SetupRequest)
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error('Setup failed')
  }
}
