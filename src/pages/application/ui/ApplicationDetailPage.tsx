import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@workos-inc/authkit-react'
import { useApplications } from '@/entities/application'
import { InlineEditableUrl } from '@/shared/ui/InlineEditableUrl'
import { InlineEditableText } from '@/shared/ui/InlineEditableText'
import { Navigation } from '@/shared/ui/Navigation'
import { useTranslation } from '@/shared/i18n'
import { getUserJobState } from '@/shared/api'
import { DetailSidebar } from './sidebar/DetailSidebar'
import { JobDescriptionCard } from './cards/JobDescriptionCard'
import { NotesCard } from './cards/NotesCard'
import { InterviewPreparationCard } from './cards/InterviewPreparationCard'

import styles from './ApplicationDetailPage.module.css'

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { applications, updateStatus, updateJobField, updateDate, deleteApplication } = useApplications()
  const { t } = useTranslation()
  const { getAccessToken } = useAuth()

  const application = applications.find((app) => app.id === id)
  const canEdit = !!application?.jobId

  const [jobDescription, setJobDescription] = useState<string | undefined>(application?.description)
  const hasDescription = !!application?.description

  useEffect(() => {
    if (!id || hasDescription) return

    let cancelled = false

    async function fetchDescription() {
      try {
        const token = await getAccessToken()
        const state = await getUserJobState(token, id!)
        if (!cancelled && state.description) {
          setJobDescription(state.description)
        }
      } catch (err) {
        console.warn('Failed to fetch job state:', err)
      }
    }

    fetchDescription()

    return () => { cancelled = true }
  }, [id, hasDescription, getAccessToken])

  const handleStatusChange = (status: string) => {
    if (application) {
      updateStatus(application.id, status as typeof application.status)
    }
  }

  const handleDelete = () => {
    if (application && confirm(t('pages.applicationDetail.confirmDelete'))) {
      deleteApplication(application.id)
      navigate('/applications')
    }
  }

  if (!application) {
    return (
      <>
        <Navigation />
        <div className={styles.root}>
          <div className={styles.notFound}>
            <h1>{t('pages.applicationDetail.notFound.title')}</h1>
            <p>{t('pages.applicationDetail.notFound.text')}</p>
            <Link to="/">
              <button className={styles.notFoundButton}>
                {t('pages.applicationDetail.notFound.backButton')}
              </button>
            </Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className={styles.root}>
        <header className={styles.header}>
          <Link to="/applications" className={styles.back}>
            {t('pages.applicationDetail.backLink')}
          </Link>
          <div className={styles.headerContent}>
            <InlineEditableText
              value={application.company}
              onSave={(value) => updateJobField(application.id, 'company', value)}
              label={t('pages.applicationDetail.sections.company')}
              disabled={!canEdit}
              className={styles.companyName}
            />
            <InlineEditableText
              value={application.position}
              onSave={(value) => updateJobField(application.id, 'position', value)}
              label={t('pages.applicationDetail.sections.position')}
              disabled={!canEdit}
              className={styles.positionName}
            />
            <div className={styles.url}>
              <InlineEditableUrl
                url={application.url}
                onSave={(url) => updateJobField(application.id, 'url', url)}
              />
            </div>
          </div>
        </header>

        <div className={styles.body}>
          <DetailSidebar
            application={application}
            canEdit={canEdit}
            onStatusChange={handleStatusChange}
            onUpdateField={updateJobField}
            onUpdateDate={updateDate}
            onDelete={handleDelete}
          />
          <main className={styles.main}>
            <JobDescriptionCard
              value={jobDescription}
              canEdit={canEdit}
              onSave={(value) => {
                setJobDescription(value)
                updateJobField(application.id, 'description', value)
              }}
            />
            <div className={styles.contentGrid}>
              <NotesCard applicationId={application.id} />
              <div className={styles.prepColumn}>
                <InterviewPreparationCard applicationId={application.id} />
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}
