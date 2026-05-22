/**
 * Backend parse response DTO.
 * The backend owns source detection, extraction, and normalization.
 */
export interface ParsedJobDTO {
  company_name: string
  job_title: string
  source: string
  source_url: string
  location: string
  description: string
  salary?: string
}

/**
 * User-editable normalized data — the output of the import flow.
 */
export interface EditableImportedJob {
  company: string
  title: string
  sourceUrl?: string
  location?: string
  salary?: string
  description?: string
  source?: string
  status: 'interested' | 'applied'
}

export type ParsePhase = 'loading' | 'success' | 'failed'

/**
 * Import session for telemetry, debugging, and future retries.
 */
export interface ImportSession {
  id: string
  startedAt: Date
  url: string
  parsePhase: ParsePhase
  parsedJob?: ParsedJobDTO
  error?: string
}

export type ImportStep = 'url' | 'parsing' | 'edit'
