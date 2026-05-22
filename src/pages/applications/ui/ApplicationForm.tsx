import { useState, type FormEvent } from 'react'
import { useAuth } from '@workos-inc/authkit-react'
import { useCrypto } from '@/shared/lib/crypto'
import { Card } from '@/shared/ui/Card'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'
import { STATUS_OPTIONS, toApiStatus, fromApiStatus, STATUS_LABEL_KEYS, type Application } from '@/entities/application'
import { createApplication } from '@/shared/api'
import {
  generateDek,
  encryptApplicationData,
  encryptDekWithPublicKey,
  type ApplicationData,
} from '@/shared/lib/crypto'

interface ApplicationFormProps {
  onSubmit: (application: Omit<Application, 'id'>) => void
  onCancel: () => void
}

export function ApplicationForm({ onSubmit, onCancel }: ApplicationFormProps) {
  const { getAccessToken } = useAuth()
  const { publicKey } = useCrypto()
  const { t } = useTranslation()
  const [company, setCompany] = useState('')
  const [position, setPosition] = useState('')
  const [status, setStatus] = useState<Application['status']>('Applied')
  const [salary, setSalary] = useState('')
  const [url, setUrl] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const translatedStatusOptions = STATUS_OPTIONS.map(o => ({
    value: o.value,
    label: t(STATUS_LABEL_KEYS[o.value]),
  }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!company.trim() || !position.trim()) {
      return
    }

    // Check if public key is available
    if (!publicKey) {
      setError(t('pages.applications.form.encryptionError'))
      return
    }

    setIsSubmitting(true)

    try {
      // 1. Generate DEK (Data Encryption Key)
      const dek = generateDek()

      // 2. Encrypt sensitive data with DEK using AES-256-GCM
      const applicationData: ApplicationData = {
        position: position.trim(),
        salary: salary.trim() || undefined,
        url: url.trim() || undefined,
      }
      const encryptedData = await encryptApplicationData(applicationData, dek)

      // 3. Encrypt DEK with user's public key using PGP
      const encryptedDek = await encryptDekWithPublicKey(dek, publicKey)

      // 4. Convert status to lowercase for API (Applied -> applied)
      const apiStatus = toApiStatus(status)

      // 5. Get access token and create application via API
      const token = await getAccessToken()
      const response = await createApplication(token, {
        company_name: company.trim(),
        status: apiStatus,
        encrypted_data: encryptedData,
        encrypted_dek: encryptedDek,
      })

      // 6. Call the original onSubmit callback with the data (id is added by the context)
      onSubmit({
        company: response.company_name,
        position: position.trim(),
        status: fromApiStatus(response.status),
        salary: salary.trim() || undefined,
        url: url.trim() || undefined,
        date,
      })

      // Reset form
      setCompany('')
      setPosition('')
      setStatus('Applied')
      setSalary('')
      setUrl('')
      setDate(new Date().toISOString().split('T')[0])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('pages.applications.form.createFailed')
      setError(errorMessage)
      console.error('Error creating application:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="application-form">
      <h2 className="application-form__title">{t('pages.applications.form.title')}</h2>
      {error && (
        <div className="application-form__error" style={{ color: 'var(--accent)', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <Input
          label={t('pages.applications.form.companyLabel')}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder={t('pages.applications.form.companyPlaceholder')}
          required
          disabled={isSubmitting}
        />

        <Input
          label={t('pages.applications.form.positionLabel')}
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          placeholder={t('pages.applications.form.positionPlaceholder')}
          required
          disabled={isSubmitting}
        />

        <Select
          label={t('pages.applications.form.statusLabel')}
          value={status}
          onChange={(e) => setStatus(e.target.value as Application['status'])}
          options={translatedStatusOptions}
          disabled={isSubmitting}
        />

        <Input
          label={t('pages.applications.form.salaryLabel')}
          type="text"
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          placeholder={t('pages.applications.form.salaryPlaceholder')}
          disabled={isSubmitting}
        />

        <Input
          label={t('pages.applications.form.urlLabel')}
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t('pages.applications.form.urlPlaceholder')}
          disabled={isSubmitting}
        />

        <Input
          label={t('pages.applications.form.dateLabel')}
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          disabled={isSubmitting}
        />

        <div className="application-form__actions">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            {t('pages.applications.form.cancelButton')}
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? t('pages.applications.form.submitting') : t('pages.applications.form.submitButton')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
