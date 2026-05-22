import { useState, useCallback, useRef } from 'react'
import { useAuth } from '@workos-inc/authkit-react'
import { discoverJobs, updateJobState, type JobListing } from '@/entities/job'
import type { JobStatus } from '@/entities/job/model/workflow'

export type DiscoverMode = 'initial' | 'compact-edit' | 'browsing'

const PAGE_SIZE = 50

/**
 * Hook for discovering and searching jobs.
 *
 * Manual search triggered via triggerSearch():
 * - No auto-fetch on mount
 * - No debounced search
 * - Form state managed locally
 * - Search only on button click or Enter key
 *
 * Mode state tracks UI state:
 * - 'initial': First visit, show full onboarding form
 * - 'compact-edit': Editing filters with compact interface
 * - 'browsing': Results-focused browsing mode
 *
 * @returns Object with jobs state, loading/error states, form state, mode state, and search function
 */
export function useDiscoverJobs() {
  const { getAccessToken } = useAuth()
  const [jobs, setJobs] = useState<JobListing[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [locations, setLocations] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [mode, setMode] = useState<DiscoverMode>('initial')
  const [hasMore, setHasMore] = useState(false)

  const offsetRef = useRef(0)

  const triggerSearch = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const token = await getAccessToken()

      const params: { q?: string; tags?: string[]; locations?: string[]; limit: number; offset: number } = {
        limit: PAGE_SIZE,
        offset: 0,
      }

      if (searchQuery.trim()) {
        params.q = searchQuery.trim()
      }

      if (locations.length > 0) {
        params.locations = locations
      }

      if (tags.length > 0) {
        params.tags = tags
      }

      const results = await discoverJobs(token, params)
      setJobs(results)
      offsetRef.current = results.length
      setHasMore(results.length === PAGE_SIZE)

      setMode('browsing')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to search jobs'
      setError(message)
      setJobs([])
    } finally {
      setIsLoading(false)
    }
  }, [searchQuery, locations, tags, getAccessToken])

  const loadMore = useCallback(async () => {
    if (isLoadingMore) return
    try {
      setIsLoadingMore(true)
      const token = await getAccessToken()

      const params: { q?: string; tags?: string[]; locations?: string[]; limit: number; offset: number } = {
        limit: PAGE_SIZE,
        offset: offsetRef.current,
      }

      if (searchQuery.trim()) {
        params.q = searchQuery.trim()
      }

      if (locations.length > 0) {
        params.locations = locations
      }

      if (tags.length > 0) {
        params.tags = tags
      }

      const results = await discoverJobs(token, params)
      setJobs(prev => [...prev, ...results])
      offsetRef.current += results.length
      setHasMore(results.length === PAGE_SIZE)
    } catch (err) {
      console.error('Failed to load more jobs:', err)
    } finally {
      setIsLoadingMore(false)
    }
  }, [isLoadingMore, searchQuery, locations, tags, getAccessToken])

  const updateJobStatus = useCallback(async (jobId: string, status: JobStatus) => {
    const token = await getAccessToken()
    const result = await updateJobState(token, jobId, status)

    // CRITICAL: Job stays in list, only status updates
    setJobs(prevJobs =>
      prevJobs.map(job =>
        job.id === jobId
          ? { ...job, status: result.status }
          : job
      )
    )

    return result
  }, [getAccessToken])

  return {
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
  }
}
