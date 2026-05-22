import { useState } from 'react'
import { useApplications } from '@/entities/application'
import { Navigation } from '@/shared/ui/Navigation'
import { useTranslation } from '@/shared/i18n'
import { Button } from '@/shared/ui/Button'
import { ImportJobModal } from '@/features/job-import'
import type { EditableImportedJob } from '@/features/job-import'
import { PipelinePanel } from './PipelinePanel'
import { RejectedPanel } from './RejectedPanel'
import styles from './ApplicationsPage.module.css'

type Tab = 'pipeline' | 'rejected' | 'ignored'

export function ApplicationsPage() {
  const { applications, isLoading, error, addApplication } = useApplications()
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<Tab>('pipeline')
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)

  const pipelineApps = applications.filter((a) => a.status !== 'Rejected' && a.status !== 'Ignored')
  const rejectedApps = applications.filter((a) => a.status === 'Rejected')
  const ignoredApps = applications.filter((a) => a.status === 'Ignored')

  const handleImportSave = async (data: EditableImportedJob) => {
    await addApplication(data)
    setIsImportModalOpen(false)
  }

  return (
    <>
      <Navigation />
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>{t('pages.applications.pipeline.title')}</h1>
          <Button variant="workspace" onClick={() => setIsImportModalOpen(true)}>
            {t('pages.applications.pipeline.importButton')}
          </Button>
        </header>

        {isLoading ? (
          <div className={styles.empty}>{t('pages.applications.loading')}</div>
        ) : error ? (
          <div className={styles.error}>
            {t('pages.applications.errorPrefix')} {error.message}
          </div>
        ) : (
          <>
            <nav className={styles.tabs}>
              <button
                className={activeTab === 'pipeline' ? styles.tabActive : styles.tab}
                onClick={() => setActiveTab('pipeline')}
              >
                {t('pages.applications.tabs.pipeline')}
                <span className={styles.tabCount}>{pipelineApps.length}</span>
              </button>
              <button
                className={activeTab === 'rejected' ? styles.tabActive : styles.tab}
                onClick={() => setActiveTab('rejected')}
              >
                {t('pages.applications.tabs.rejected')}
                <span className={styles.tabCount}>{rejectedApps.length}</span>
              </button>
              <button
                className={activeTab === 'ignored' ? styles.tabActive : styles.tab}
                onClick={() => setActiveTab('ignored')}
              >
                {t('pages.applications.tabs.ignored')}
                <span className={styles.tabCount}>{ignoredApps.length}</span>
              </button>
            </nav>

            {activeTab === 'pipeline' ? (
              <PipelinePanel applications={pipelineApps} />
            ) : activeTab === 'rejected' ? (
              <RejectedPanel applications={rejectedApps} emptyKey="pages.applications.rejected.empty" />
            ) : (
              <RejectedPanel applications={ignoredApps} emptyKey="pages.applications.ignored.empty" />
            )}
          </>
        )}
      </div>

      {isImportModalOpen && (
        <ImportJobModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onSave={handleImportSave}
        />
      )}
    </>
  )
}
