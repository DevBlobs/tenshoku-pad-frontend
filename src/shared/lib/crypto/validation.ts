export interface PasswordRequirement {
  id: string
  labelKey: string
  met: boolean
}

export interface PasswordValidationResult {
  valid: boolean
  strength: 'Weak' | 'Good' | 'Strong'
  requirements: PasswordRequirement[]
}

/**
 * Validates password strength according to security requirements.
 *
 * Requirements:
 * - Minimum 8 characters
 * - At least one lowercase letter
 * - At least one uppercase letter
 * - At least one number
 * - At least one special character
 *
 * @param password - The password to validate
 * @returns Validation result with valid flag and array of requirements
 */
export function validatePasswordStrength(password: string): PasswordValidationResult {
  const requirements: PasswordRequirement[] = [
    {
      id: 'length',
      labelKey: 'shared.passwordRequirements.length',
      met: password.length >= 8,
    },
    {
      id: 'lowercase',
      labelKey: 'shared.passwordRequirements.lowercase',
      met: /[a-z]/.test(password),
    },
    {
      id: 'uppercase',
      labelKey: 'shared.passwordRequirements.uppercase',
      met: /[A-Z]/.test(password),
    },
    {
      id: 'number',
      labelKey: 'shared.passwordRequirements.number',
      met: /\d/.test(password),
    },
    {
      id: 'special',
      labelKey: 'shared.passwordRequirements.special',
      met: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
    },
  ]

  const metCount = requirements.filter((r) => r.met).length
  let strength: 'Weak' | 'Good' | 'Strong' = 'Weak'

  if (metCount === requirements.length) {
    strength = 'Strong'
  } else if (metCount >= 3) {
    strength = 'Good'
  }

  return {
    valid: metCount === requirements.length,
    strength,
    requirements,
  }
}

/**
 * Checks if two passwords match.
 *
 * @param password - First password
 * @param confirmPassword - Confirmation password
 * @returns True if passwords match
 */
export function passwordsMatch(password: string, confirmPassword: string): boolean {
  return password === confirmPassword
}
