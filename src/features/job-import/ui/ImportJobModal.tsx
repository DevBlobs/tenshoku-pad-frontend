import { useState, useCallback, useRef, type FormEvent } from 'react'
import { useAuth } from '@workos-inc/authkit-react'
import { Modal } from '@/shared/ui/Modal'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'
import { parseJobUrl } from '@/shared/api'
import { detectSourceHint } from '../lib/detect-source'
import { emitImportEvent } from '../lib/events'
import type { EditableImportedJob, ParsedJobDTO } from '../model/types'
import styles from './ImportJobModal.module.css'

interface ImportJobModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: EditableImportedJob) => Promise<void>
}

export function ImportJobModal({ isOpen, onClose, onSave }: ImportJobModalProps) {
  const { t } = useTranslation()
  const { getAccessToken } = useAuth()
  const urlInputRef = useRef<HTMLInputElement>(null)

  const [url, setUrl] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [parseHint, setParseHint] = useState<string | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)

  const [company, setCompany] = useState('')
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [salary, setSalary] = useState('')
  const [description, setDescription] = useState('')
  const [source, setSource] = useState('')
  const [status, setStatus] = useState<'interested' | 'applied'>('interested')

  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sessionId] = useState(() => crypto.randomUUID())

  const statusOptions = [
    { value: 'interested', label: t('features.jobImport.editStep.statusInterested') },
    { value: 'applied', label: t('features.jobImport.editStep.statusApplied') },
  ]

  const handleImport = useCallback(async (e: FormEvent) => {
    e.preventDefault()
    setParseError(null)

    const trimmed = url.trim()
    if (!trimmed) return

    try {
      new URL(trimmed)
    } catch {
      setParseError(t('features.jobImport.urlStep.invalidUrl'))
      return
    }

    const hint = detectSourceHint(trimmed)
    setParseHint(hint?.displayName || null)
    setIsParsing(true)

    emitImportEvent('import_started', { sessionId, url: trimmed })
    if (hint) {
      emitImportEvent('source_detected', { sessionId, source: hint.displayName })
    }

    try {
      const token = await getAccessToken()
      const parsed: ParsedJobDTO = await parseJobUrl(token, trimmed)

      emitImportEvent('parse_succeeded', { sessionId })

      setCompany(parsed.company_name || '')
      setTitle(parsed.job_title || '')
      setLocation(parsed.location || '')
      setSalary(parsed.salary || '')
      setDescription(parsed.description || '')
      setSource(parsed.source || '')
      setParseError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : t('features.jobImport.parsing.failed')
      setParseError(message)
      emitImportEvent('parse_failed', { sessionId, error: message })
    } finally {
      setIsParsing(false)
    }
  }, [getAccessToken, sessionId, t, url])

  const handleSave = useCallback(async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!company.trim() || !title.trim()) {
      setError(t('features.jobImport.editStep.requiredFields'))
      return
    }

    setIsSaving(true)
    try {
      await onSave({
        company: company.trim(),
        title: title.trim(),
        sourceUrl: url.trim() || undefined,
        location: location.trim() || undefined,
        salary: salary.trim() || undefined,
        description: description.trim() || undefined,
        source: source.trim() || undefined,
        status,
      })
      emitImportEvent('import_completed', { sessionId, company: company.trim() })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('features.jobImport.editStep.saveFailed'))
    } finally {
      setIsSaving(false)
    }
  }, [company, title, url, location, salary, description, source, status, onSave, sessionId, t])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('features.jobImport.modalTitle')}
      footer={
        <div className={styles.footer}>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            {t('features.jobImport.editStep.cancelButton')}
          </Button>
          <Button variant="workspace" onClick={() => handleSave(new Event('submit') as unknown as FormEvent)} disabled={isSaving}>
            {isSaving ? t('features.jobImport.editStep.saving') : t('features.jobImport.editStep.saveButton')}
          </Button>
        </div>
      }
    >
      <form className={styles.root} onSubmit={handleSave}>
        {/* URL import section */}
        <div className={styles.importSection}>
          <div className={styles.urlRow}>
            <input
              ref={urlInputRef}
              type="url"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setParseError(null) }}
              placeholder={t('features.jobImport.urlStep.placeholder')}
              className={styles.urlInput}
              disabled={isParsing}
            />
            <Button
              type="button"
              variant="workspace"
              className={styles.parseButton}
              onClick={handleImport}
              disabled={isParsing || !url.trim()}
            >
              {isParsing ? t('features.jobImport.parsing.detecting') : t('features.jobImport.urlStep.parseButton')}
            </Button>
          </div>
          {parseHint && isParsing && (
            <p className={styles.parsingHint}>
              {t('features.jobImport.parsing.detectingSource', { source: parseHint })}
            </p>
          )}
          {parseError && <p className={styles.parseError}>{parseError}</p>}
        </div>

        <div className={styles.divider}>
          <span className={styles.dividerText}>{t('features.jobImport.divider.or')}</span>
        </div>

        {/* Editable fields */}
        <div className={styles.fields}>
          {error && <div className={styles.fieldError}>{error}</div>}

          <Input
            label={t('features.jobImport.editStep.companyLabel')}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder={t('features.jobImport.editStep.companyPlaceholder')}
            required
            disabled={isSaving}
          />
          <Input
            label={t('features.jobImport.editStep.titleLabel')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('features.jobImport.editStep.titlePlaceholder')}
            required
            disabled={isSaving}
          />
          <Input
            label={t('features.jobImport.editStep.locationLabel')}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t('features.jobImport.editStep.locationPlaceholder')}
            disabled={isSaving}
          />
          <Input
            label={t('features.jobImport.editStep.salaryLabel')}
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            placeholder={t('features.jobImport.editStep.salaryPlaceholder')}
            disabled={isSaving}
          />
          <Input
            label={t('features.jobImport.editStep.sourceLabel')}
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder={t('features.jobImport.editStep.sourcePlaceholder')}
            disabled={isSaving}
          />
          <div className={styles.textareaWrapper}>
            <label className={styles.textareaLabel}>
              {t('features.jobImport.editStep.descriptionLabel')}
            </label>
            <textarea
              className={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('features.jobImport.editStep.descriptionPlaceholder')}
              rows={6}
              disabled={isSaving}
            />
          </div>
          <Select
            label={t('features.jobImport.editStep.statusLabel')}
            value={status}
            onChange={(e) => setStatus(e.target.value as 'interested' | 'applied')}
            options={statusOptions}
            disabled={isSaving}
          />
        </div>
      </form>
    </Modal>
  )
}
