import {
  decryptApplication,
  generateDek,
  encryptApplicationData,
  encryptDekWithPublicKey,
  type ApplicationData
} from '@/shared/lib/crypto'
import type { ApiApplication, ApiUserJobState, ApplicationCreateRequest } from '@/shared/api'
import { fromApiStatus, toApiStatus } from '../lib/status-mapper'
import type { PrivateKey, PublicKey } from 'openpgp'
import type { Application } from './types'

/**
 * Maps a UserJobState (new endpoint) to the domain model.
 * Prefers plaintext top-level fields, falls back to encrypted data for url.
 */
export async function mapApiUserJobStateToModel(
  state: ApiUserJobState,
  privateKey: PrivateKey
): Promise<Application> {
  const app: Application = {
    id: state.id,
    company: state.company_name,
    position: state.job_title || 'Unknown position',
    status: fromApiStatus(state.status),
    salary: state.salary || undefined,
    date: state.applied_at || undefined,
    url: state.source_url || undefined,
    source: state.source || undefined,
    sourceUrl: state.source_url || undefined,
    location: state.location || undefined,
    description: state.description || undefined,
    resumeUrl: state.resume_url || undefined,
    coverLetterUrl: state.cover_letter_url || undefined,
    jobId: state.job_id || undefined,
  }

  if (!state.encrypted_data || !state.encrypted_dek) {
    return app
  }

  try {
    const decryptedData = await decryptApplication(
      state.encrypted_data,
      state.encrypted_dek,
      privateKey
    )

    if (!app.url && decryptedData.url) {
      app.url = decryptedData.url
    }
  } catch (err) {
    console.warn('Failed to decrypt user job state:', {
      id: state.id,
      company: state.company_name,
      error: err instanceof Error ? err.message : err,
    })
  }

  return app
}

/**
 * Maps an API application object to the domain model by decrypting sensitive data.
 * Kept for backward compatibility with the old /api/v1/applications endpoint.
 */
export async function mapApiApplicationToModel(
  app: ApiApplication,
  privateKey: PrivateKey
): Promise<Application> {
  const hasEncryptedData = app.encrypted_data && app.encrypted_data.length > 0
  const hasEncryptedDek = app.encrypted_dek && app.encrypted_dek.length > 0

  if (!hasEncryptedData || !hasEncryptedDek) {
    return {
      id: app.id,
      company: app.company_name,
      status: fromApiStatus(app.status),
      date: undefined,
      position: 'Unknown position',
      salary: undefined,
      url: undefined,
    }
  }

  try {
    const decryptedData = await decryptApplication(
      app.encrypted_data,
      app.encrypted_dek,
      privateKey
    )

    return {
      id: app.id,
      company: app.company_name,
      status: fromApiStatus(app.status),
      date: undefined,
      position: decryptedData.position,
      salary: decryptedData.salary,
      url: decryptedData.url,
    }
  } catch (err) {
    console.warn('Failed to decrypt application, showing as encrypted:', {
      id: app.id,
      company: app.company_name,
      error: err instanceof Error ? err.message : err,
    })
    return {
      id: app.id,
      company: app.company_name,
      status: fromApiStatus(app.status),
      date: undefined,
      position: '[Encrypted data - unable to decrypt]',
      salary: undefined,
      url: undefined,
    }
  }
}

/**
 * Prepares an application creation request by encrypting sensitive data.
 */
export async function prepareCreateRequest(
  company: string,
  status: Application['status'],
  data: ApplicationData,
  publicKey: PublicKey
): Promise<ApplicationCreateRequest> {
  const dek = generateDek()
  const encrypted_data = await encryptApplicationData(data, dek)
  const encrypted_dek = await encryptDekWithPublicKey(dek, publicKey)

  return {
    company_name: company,
    status: toApiStatus(status),
    encrypted_data,
    encrypted_dek,
  }
}
