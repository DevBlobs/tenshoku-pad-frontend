/**
 * Page-specific types for Master Password Setup
 */

export interface PasswordStrengthLevel {
  level: 'weak' | 'good' | 'strong'
  score: number // 0-3
  color: string
}

export interface SetupFormData {
  password: string
  confirmPassword: string
  understood: boolean
}

export interface ValidationError {
  password?: string[]
  confirmPassword?: string
  understood?: string
}
