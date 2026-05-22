export * from './crypto.context'
export { uint8ToBase64, base64ToUint8Array } from './base64'
export { EncryptedContentBoundary } from './EncryptedContentBoundary'
export {
  getCryptoMaterial,
  setupCrypto,
} from './setup'
export { unlockPrivateKey } from './unlock'
export {
  validatePasswordStrength,
  passwordsMatch,
} from './validation'
export {
  decryptData,
  decryptApplication,
  type ApplicationData,
} from './decrypt'
export {
  encryptData,
  generateDek,
  encryptApplicationData,
  encryptDekWithPublicKey,
} from './encrypt'
export type { PasswordValidationResult } from './validation'
export type {
  CryptoMaterial,
  SetupRequest,
  SetupError,
  ApiApplicationStatus,
  ApplicationCreateRequest,
  ApplicationCreateResponse,
} from '@/shared/api'
