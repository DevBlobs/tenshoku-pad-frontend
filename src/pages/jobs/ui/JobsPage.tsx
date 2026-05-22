import { Navigation } from '@/shared/ui/Navigation'
import { JobDiscovery } from '@/widgets/job-discovery'
import styles from './JobsPage.module.css'

export function JobsPage() {
  return (
    <>
      <Navigation />
      <div className={styles.workspace}>
        <JobDiscovery />
      </div>
    </>
  )
}
