const STORAGE_PREFIX = 'tenshoku-pad_'

/**
 * Error thrown when localStorage operation fails
 */
export class LocalStorageError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LocalStorageError'
  }
}

/**
 * Gets the full storage key with prefix
 */
function getPrefixedKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`
}

/**
 * Saves data to localStorage with error handling
 *
 * @param key - The storage key (without prefix)
 * @param value - The value to store
 * @throws LocalStorageError if the save operation fails
 */
export function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value)
    localStorage.setItem(getPrefixedKey(key), serialized)
  } catch {
    throw new LocalStorageError(`Failed to save to localStorage: ${key}`)
  }
}

/**
 * Loads data from localStorage with error handling
 *
 * @param key - The storage key (without prefix)
 * @param defaultValue - The default value to return if key doesn't exist or on error
 * @returns The stored value or defaultValue
 */
export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(getPrefixedKey(key))
    if (item === null) {
      return defaultValue
    }
    return JSON.parse(item) as T
  } catch {
    // Return default value on parse error or other issues
    return defaultValue
  }
}

/**
 * Removes data from localStorage with error handling
 *
 * @param key - The storage key (without prefix)
 */
export function removeFromLocalStorage(key: string): void {
  try {
    localStorage.removeItem(getPrefixedKey(key))
  } catch {
    throw new LocalStorageError(`Failed to remove from localStorage: ${key}`)
  }
}

/**
 * Checks if localStorage is available and has space
 *
 * @returns true if localStorage is available
 */
export function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__tenshoku_pad_test__'
    localStorage.setItem(testKey, 'test')
    localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}
