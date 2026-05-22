import { useState, useRef } from 'react'
import { JobCard, type JobListing } from '@/entities/job'
import type { JobStatus } from '@/entities/job/model/workflow'
import { Button } from '@/shared/ui/Button'
import { TagInput } from '@/shared/ui/TagInput'
import { useTranslation, useTranslations } from '@/shared/i18n'
import { useDiscoverJobs } from '../model/useDiscoverJobs'
import { FilterSummaryBar } from './FilterSummaryBar'
import { CompactFilterEdit } from './CompactFilterEdit'
import { JobPreviewModal } from '@/features/job-preview'
import styles from './JobDiscovery.module.css'

/**
 * JobDiscovery - Widget for searching and discovering job opportunities.
 * Features three-mode UI: initial (onboarding), compact-edit (editing filters), browsing (results-focused).
 */
export function JobDiscovery() {
  const { t } = useTranslation()
  const translations = useTranslations()
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null)
  const filterAreaRef = useRef<HTMLDivElement>(null)
  const isModalOpen = selectedJob !== null
  const [updatingJobs, setUpdatingJobs] = useState<Set<string>>(new Set())

  const {
    jobs,
    setJobs,
    isLoading,
    isLoadingMore,
    error,
    searchQuery,
    setSearchQuery,
    locations,
    setLocations,
    tags,
    setTags,
    triggerSearch,
    loadMore,
    hasMore,
    mode,
    setMode,
    updateJobStatus,
  } = useDiscoverJobs()

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      triggerSearch()
    }
  }

  const handlePopularTagClick = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag])
    }
  }

  const handleDiscoverJobs = () => {
    triggerSearch()
  }

  const handleEditFilters = () => {
    const nextMode = mode === 'compact-edit' ? 'browsing' : 'compact-edit'
    setMode(nextMode)
    if (nextMode === 'compact-edit') {
      requestAnimationFrame(() => {
        filterAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  const handleApplyFilters = () => {
    triggerSearch()
  }

  const handleCancelEdit = () => {
    setMode('browsing')
  }

  const handlePreviewJob = (job: JobListing) => {
    setSelectedJob(job)
  }

  const handleCloseModal = () => {
    setSelectedJob(null)
  }

  const handleTransitionStatus = async (jobId: string, newStatus: JobStatus) => {
    if (updatingJobs.has(jobId)) return

    // Store previous state for rollback
    const previousStatus = jobs.find(j => j.id === jobId)?.status

    setUpdatingJobs(prev => new Set(prev).add(jobId))

    // Optimistic update - job stays in list
    setJobs(prevJobs =>
      prevJobs.map(job =>
        job.id === jobId
          ? { ...job, status: newStatus }
          : job
      )
    )

    try {
      await updateJobStatus(jobId, newStatus)
    } catch (err) {
      console.error('Failed to update job status:', err)
      // Rollback to actual previous status, not undefined
      setJobs(prevJobs =>
        prevJobs.map(job =>
          job.id === jobId && previousStatus !== undefined
            ? { ...job, status: previousStatus }
            : job
        )
      )
    } finally {
      setUpdatingJobs(prev => {
        const next = new Set(prev)
        next.delete(jobId)
        return next
      })
    }
  }

  const getModeClass = () => {
    switch (mode) {
      case 'initial':
        return styles.modeInitial
      case 'compact-edit':
        return styles.modeCompactEdit
      case 'browsing':
        return styles.modeBrowsing
      default:
        return ''
    }
  }

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>⏳</div>
          <h3 className={styles.emptyTitle}>{t('widgets.jobDiscovery.emptyStates.searchingTitle')}</h3>
          <p className={styles.emptyText}>{t('widgets.jobDiscovery.emptyStates.searchingText')}</p>
        </div>
      )
    }

    if (error) {
      return (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>⚠️</div>
          <h3 className={styles.emptyTitle}>{t('widgets.jobDiscovery.emptyStates.errorTitle')}</h3>
          <p className={styles.emptyText}>
            {error === 'unauthenticated' ? t('widgets.jobDiscovery.emptyStates.errorUnauthenticated') : t('widgets.jobDiscovery.emptyStates.errorDefault')}
          </p>
        </div>
      )
    }

    if (jobs.length === 0 && mode !== 'initial') {
      return (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>📭</div>
          <h3 className={styles.emptyTitle}>{t('widgets.jobDiscovery.emptyStates.noResultsTitle')}</h3>
          <p className={styles.emptyText}>{t('widgets.jobDiscovery.emptyStates.noResultsText')}</p>
        </div>
      )
    }

    if (mode === 'initial') {
      return (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🔍</div>
          <h3 className={styles.emptyTitle}>{t('widgets.jobDiscovery.emptyStates.initialTitle')}</h3>
          <p className={styles.emptyText}>{t('widgets.jobDiscovery.emptyStates.initialText')}</p>
        </div>
      )
    }

    return null
  }

  const popularTags = translations.widgets.jobDiscovery.popularTags

  return (
    <div className={`${styles.root} ${getModeClass()}`}>
      {/* HEADER */}
      <header className={styles.header}>
        <h2 className={styles.title}>
          {mode === 'initial' ? t('widgets.jobDiscovery.header.discoverJobs') : t('widgets.jobDiscovery.header.jobs')}
        </h2>
        {mode === 'initial' && <p className={styles.subtitle}>{t('widgets.jobDiscovery.header.subtitle')}</p>}
      </header>

      {/* INITIAL MODE: Full search form */}
      {mode === 'initial' && (
        <>
          <div className={styles.search}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder={t('widgets.jobDiscovery.search.placeholder')}
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className={styles.section}>
            <label className={styles.sectionLabel}>{t('widgets.jobDiscovery.search.locationsLabel')}</label>
            <TagInput
              tags={locations}
              onChange={setLocations}
              placeholder={t('widgets.jobDiscovery.search.locationsPlaceholder')}
            />
          </div>

          <div className={styles.section}>
            <label className={styles.sectionLabel}>{t('widgets.jobDiscovery.search.tagsLabel')}</label>
            <TagInput
              tags={tags}
              onChange={setTags}
              placeholder={t('widgets.jobDiscovery.search.tagsPlaceholder')}
            />
            <div className={styles.popularTags}>
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={styles.popularTag}
                  onClick={() => handlePopularTagClick(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.search}>
            <Button
              className={styles.searchButton}
              variant="workspace"
              onClick={handleDiscoverJobs}
              disabled={isLoading}
            >
              {isLoading ? t('widgets.jobDiscovery.search.searching') : t('widgets.jobDiscovery.search.discoverButton')}
            </Button>
          </div>
        </>
      )}

      {/* COMPACT-EDIT & BROWSING: Summary bar */}
      {mode !== 'initial' && (
        <div ref={filterAreaRef}>
          <FilterSummaryBar
            searchQuery={searchQuery}
            locations={locations}
            tags={tags}
            jobCount={jobs.length}
            isEditing={mode === 'compact-edit'}
            onEdit={handleEditFilters}
          />

          {/* Compact edit interface */}
          {mode === 'compact-edit' && (
            <CompactFilterEdit
              searchQuery={searchQuery}
              locations={locations}
              tags={tags}
              isLoading={isLoading}
              onSearchQueryChange={setSearchQuery}
              onLocationsChange={setLocations}
              onTagsChange={setTags}
              onApply={handleApplyFilters}
              onCancel={handleCancelEdit}
            />
          )}
        </div>
      )}

      {/* RESULTS */}
      {renderEmptyState() || (
        <div className={styles.results}>
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onPreview={handlePreviewJob}
              onTransitionStatus={handleTransitionStatus}
              isUpdating={updatingJobs.has(job.id)}
            />
          ))}
        </div>
      )}

      {/* LOAD MORE */}
      {hasMore && mode !== 'initial' && (
        <div className={styles.loadMore}>
          <Button
            variant="workspace"
            onClick={loadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? t('widgets.jobDiscovery.loadMore.loading') : t('widgets.jobDiscovery.loadMore.loadMore')}
          </Button>
        </div>
      )}

      {/* Job Preview Modal - always rendered, controlled by isOpen prop */}
      <JobPreviewModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onTransitionStatus={handleTransitionStatus}
        isUpdating={selectedJob ? updatingJobs.has(selectedJob.id) : false}
      />
    </div>
  )
}
