/**
 * Lightweight hostname → display name mapping for optimistic UI.
 * NOT the source of truth — backend overrides this.
 */

interface SourceHint {
  displayName: string
}

const DOMAIN_SOURCE_MAP: Record<string, string> = {
  'linkedin.com': 'LinkedIn',
  'boards.greenhouse.io': 'Greenhouse',
  'greenhouse.io': 'Greenhouse',
  'jobs.lever.co': 'Lever',
  'lever.co': 'Lever',
  'ashbyhq.com': 'Ashby',
  'indeed.com': 'Indeed',
  'glassdoor.com': 'Glassdoor',
  'wellfound.com': 'Wellfound',
  'angel.co': 'Wellfound',
}

export function detectSourceHint(url: string): SourceHint | null {
  try {
    const hostname = new URL(url).hostname.toLowerCase()
    for (const [domain, name] of Object.entries(DOMAIN_SOURCE_MAP)) {
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return { displayName: name }
      }
    }
    return { displayName: hostname }
  } catch {
    return null
  }
}
