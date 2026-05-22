import { useCallback } from 'react'
import { useLanguage } from './language.context'
import type { InterpolationParams } from './types'

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const keys = path.split('.')
  let current: unknown = obj
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined
    }
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

function interpolate(template: string, params: InterpolationParams): string {
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g'), String(value)),
    template,
  )
}

export function useTranslation() {
  const { translations } = useLanguage()

  const t = useCallback(
    (key: string, params?: InterpolationParams): string => {
      const value = getNestedValue(translations as unknown as Record<string, unknown>, key)
      if (typeof value !== 'string') {
        return key
      }
      return params ? interpolate(value, params) : value
    },
    [translations],
  )

  return { t }
}

export function useTranslations() {
  const { translations } = useLanguage()
  return translations
}
