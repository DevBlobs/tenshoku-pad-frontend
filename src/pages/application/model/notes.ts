import { loadFromLocalStorage, saveToLocalStorage, removeFromLocalStorage } from '@/shared/lib/localStorage'

const NOTES_STORAGE_KEY = 'application-notes'

export type ApplicationNotes = Record<string, string>

/**
 * Loads notes for a specific application from localStorage
 *
 * @param applicationId - The ID of the application
 * @returns The notes content, or empty string if none exist
 */
export function getApplicationNotes(applicationId: string): string {
  const allNotes = loadFromLocalStorage<ApplicationNotes>(NOTES_STORAGE_KEY, {})
  return allNotes[applicationId] || ''
}

/**
 * Saves notes for a specific application to localStorage
 *
 * @param applicationId - The ID of the application
 * @param content - The markdown content to save
 * @throws LocalStorageError if the save operation fails
 */
export function saveApplicationNotes(applicationId: string, content: string): void {
  const allNotes = loadFromLocalStorage<ApplicationNotes>(NOTES_STORAGE_KEY, {})

  if (content === '') {
    // Remove the key if content is empty to save space
    delete allNotes[applicationId]
  } else {
    allNotes[applicationId] = content
  }

  saveToLocalStorage<ApplicationNotes>(NOTES_STORAGE_KEY, allNotes)
}

/**
 * Deletes notes for a specific application from localStorage
 *
 * @param applicationId - The ID of the application
 */
export function deleteApplicationNotes(applicationId: string): void {
  const allNotes = loadFromLocalStorage<ApplicationNotes>(NOTES_STORAGE_KEY, {})
  delete allNotes[applicationId]

  if (Object.keys(allNotes).length === 0) {
    removeFromLocalStorage(NOTES_STORAGE_KEY)
  } else {
    saveToLocalStorage<ApplicationNotes>(NOTES_STORAGE_KEY, allNotes)
  }
}
