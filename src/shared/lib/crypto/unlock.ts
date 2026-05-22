import * as openpgp from 'openpgp'

/**
 * Unlock an encrypted private key with the master password.
 *
 * @param encryptedPrivateKey - The armored encrypted private key
 * @param password - The master password used to encrypt the key
 * @returns Promise<openpgp.PrivateKey> - The unlocked private key
 * @throws Error if decryption fails (wrong password or corrupt key)
 */
export async function unlockPrivateKey(
  encryptedPrivateKey: string,
  password: string
): Promise<openpgp.PrivateKey> {
  // ALWAYS trim the password - whitespace handling should be consistent
  const trimmedPassword = password.trim()

  const decryptionErrors: Array<{ attempt: string; error: unknown }> = []

  // Attempt 1: Modern v6 approach with trimmed password
  try {
    console.log('[Attempt 1] Reading and decrypting private key...')
    if (!encryptedPrivateKey) {
      throw new Error('Private key is missing')
    }

    const privateKey = await openpgp.readKey({
      armoredKey: encryptedPrivateKey.trim(),
    })

    if (!(privateKey instanceof openpgp.PrivateKey)) {
      throw new Error('Provided key is not a private key.')
    }

    const unlockedKey = await openpgp.decryptKey({
      privateKey,
      passphrase: trimmedPassword,
    })

    // Verify decryption
    const isDecrypted = typeof unlockedKey.isDecrypted === 'function'
      ? await unlockedKey.isDecrypted()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      : (unlockedKey as any).isDecrypted

    if (isDecrypted) {
      console.log('[Attempt 1] SUCCESS: Private key unlocked.')
      return unlockedKey
    }

    throw new Error('Key was not decrypted (isDecrypted returned false)')
  } catch (error) {
    console.error('[Attempt 1] Failed:', error)
    decryptionErrors.push({ attempt: 'Modern v6 API', error })
  }

  // Attempt 2: Try with AEAD protection disabled (for older key formats)
  try {
    console.log('[Attempt 2] Trying with AEAD protection disabled...')
    const privateKey = await openpgp.readKey({
      armoredKey: encryptedPrivateKey.trim(),
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const decryptOptions: any = {
      privateKey,
      passphrase: trimmedPassword,
      config: { aeadProtect: false },
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const decrypted: any = await openpgp.decryptKey(decryptOptions)

    const unlockedKey = decrypted as openpgp.PrivateKey

    const isDecrypted = typeof unlockedKey.isDecrypted === 'function'
      ? await unlockedKey.isDecrypted()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      : (unlockedKey as any).isDecrypted

    if (isDecrypted) {
      console.log('[Attempt 2] SUCCESS: Private key unlocked with AEAD disabled.')
      return unlockedKey
    }

    throw new Error('Key was not decrypted with AEAD disabled')
  } catch (error) {
    console.error('[Attempt 2] Failed:', error)
    decryptionErrors.push({ attempt: 'AEAD disabled', error })
  }

  // All attempts failed - provide detailed error
  console.error('All decryption attempts failed. Summary:', decryptionErrors)

  // Check if any error suggests wrong password
  for (const { error } of decryptionErrors) {
    if (error instanceof Error) {
      const msg = error.message.toLowerCase()
      if (
        msg.includes('passphrase') ||
        msg.includes('incorrect password') ||
        msg.includes('wrong password')
      ) {
        throw new Error('Incorrect password. Please try again.')
      }
    }
  }

  // Generic error with helpful message
  const hasPassphraseError = decryptionErrors.some(({ error }) =>
    error instanceof Error && error.message.includes('Incorrect key passphrase')
  )

  if (hasPassphraseError) {
    throw new Error(
      'Incorrect password. If you\'re sure this is the correct password, ' +
        'please use the "Reset Crypto Setup" option below to generate a new key.'
    )
  }

  throw new Error(
    'Failed to decrypt your private key. Please use the "Reset Crypto Setup" option below to generate a new key.'
  )
}
