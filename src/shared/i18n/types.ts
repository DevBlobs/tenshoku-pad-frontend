import type en from './locales/en/en.json'

export type TranslationData = typeof en
export type Language = 'en' | 'ru'

export interface InterpolationParams {
  [key: string]: string | number
}
