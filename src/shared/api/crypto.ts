const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export interface CryptoMaterial {
  encrypted_private_key: string
  public_key: string
  salt: string
  kdf: string
  version: number
  created_at: string
}

export interface SetupRequest {
  encrypted_private_key: string
  public_key: string
  salt: string
  kdf: string
}

export class SetupError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'SetupError'
    this.status = status
  }
}

export async function getCryptoMaterial(token: string): Promise<CryptoMaterial | null> {
  const res = await fetch(`${API_BASE}/api/v1/crypto/material`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (res.status === 404) {
    return null
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch crypto material: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function setupCrypto(token: string, request: SetupRequest): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/crypto/setup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  })

  if (!res.ok) {
    if (res.status === 409) {
      return
    }
    throw new SetupError(`Failed to setup crypto: ${res.status} ${res.statusText}`, res.status)
  }
}
