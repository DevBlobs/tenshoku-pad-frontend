/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useRef, useCallback, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '@workos-inc/authkit-react'
import * as openpgp from 'openpgp'
import { getCryptoMaterial } from '@/shared/api'
import { UnlockModal } from './UnlockModal'

interface CryptoContextValue {
  cryptoInitialized: boolean | null // null = unknown, true = exists, false = not exists
  isCheckingCrypto: boolean
  checkCryptoError: Error | null
  checkCrypto: () => Promise<void>
  markCryptoInitialized: () => void
  unlockedPrivateKey: openpgp.PrivateKey | null
  setUnlockedPrivateKey: (key: openpgp.PrivateKey | null) => void
  publicKey: string | null
  isLocked: boolean
  requestUnlock: (reason?: string) => Promise<void>
}

const CryptoContext = createContext<CryptoContextValue | undefined>(undefined)

export function useCrypto(): CryptoContextValue {
  const context = useContext(CryptoContext)
  if (!context) {
    throw new Error('useCrypto must be used within a CryptoProvider')
  }
  return context
}

export function CryptoProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: isAuthLoading, getAccessToken } = useAuth()
  const [cryptoInitialized, setCryptoInitialized] = useState<boolean | null>(null)
  const [isCheckingCrypto, setIsCheckingCrypto] = useState(false)
  const [checkCryptoError, setCheckCryptoError] = useState<Error | null>(null)
  const [unlockedPrivateKey, setUnlockedPrivateKey] = useState<openpgp.PrivateKey | null>(null)
  const [publicKey, setPublicKey] = useState<string | null>(null)
  const checkInProgressRef = useRef(false)

  // Unlock orchestration state
  const [showUnlockModal, setShowUnlockModal] = useState(false)
  const [unlockReason, setUnlockReason] = useState<string | null>(null)
  const unlockPromiseRef = useRef<Promise<void> | null>(null)
  const resolveUnlockRef = useRef<(() => void) | null>(null)
  const rejectUnlockRef = useRef<((err: Error) => void) | null>(null)

  const isLocked = cryptoInitialized === true && unlockedPrivateKey === null

  const checkCrypto = useCallback(async () => {
    if (checkInProgressRef.current) return

    checkInProgressRef.current = true
    setIsCheckingCrypto(true)
    setCheckCryptoError(null)

    try {
      const accessToken = await getAccessToken()
      const material = await getCryptoMaterial(accessToken)
      setCryptoInitialized(material !== null)
      if (material) {
        setPublicKey(material.public_key)
      }
    } catch (error) {
      console.error('Failed to check crypto status:', error)
      setCheckCryptoError(error instanceof Error ? error : new Error('Failed to check crypto status'))
      setCryptoInitialized(false)
    } finally {
      setIsCheckingCrypto(false)
      checkInProgressRef.current = false
    }
  }, [getAccessToken])

  const markCryptoInitialized = () => {
    setCryptoInitialized(true)
  }

  // Check crypto status when authentication completes, reset when logged out
  useEffect(() => {
    async function syncCryptoStateWithAuth() {
      if (!isAuthLoading && user) {
        try {
          await checkCrypto()
        } catch (error) {
          console.error('Error checking crypto status:', error)
        }
      } else if (!isAuthLoading && !user) {
        setCryptoInitialized(null)
        setCheckCryptoError(null)
        setPublicKey(null)
        setUnlockedPrivateKey(null)
      }
    }
    syncCryptoStateWithAuth()
  }, [checkCrypto, isAuthLoading, user])

  const requestUnlock = useCallback(async (reason?: string) => {
    if (unlockedPrivateKey) return

    if (unlockPromiseRef.current) return unlockPromiseRef.current

    setUnlockReason(reason || 'Enter your master password to continue')
    setShowUnlockModal(true)

    const promise = new Promise<void>((resolve, reject) => {
      resolveUnlockRef.current = resolve
      rejectUnlockRef.current = reject
    })
    unlockPromiseRef.current = promise
    return promise
  }, [unlockedPrivateKey])

  const handleUnlockSuccess = useCallback((key: openpgp.PrivateKey) => {
    setUnlockedPrivateKey(key)
    setShowUnlockModal(false)
    setUnlockReason(null)
    resolveUnlockRef.current?.()
    resolveUnlockRef.current = null
    rejectUnlockRef.current = null
    unlockPromiseRef.current = null
  }, [])

  const handleUnlockDismiss = useCallback(() => {
    setShowUnlockModal(false)
    setUnlockReason(null)
    rejectUnlockRef.current?.(new Error('Unlock dismissed'))
    resolveUnlockRef.current = null
    rejectUnlockRef.current = null
    unlockPromiseRef.current = null
  }, [])

  const value: CryptoContextValue = {
    cryptoInitialized,
    isCheckingCrypto,
    checkCryptoError,
    checkCrypto,
    markCryptoInitialized,
    unlockedPrivateKey,
    setUnlockedPrivateKey,
    publicKey,
    isLocked,
    requestUnlock,
  }

  return (
    <CryptoContext.Provider value={value}>
      {children}
      {showUnlockModal &&
        createPortal(
          <UnlockModal
            onSuccess={handleUnlockSuccess}
            onDismiss={handleUnlockDismiss}
            reason={unlockReason}
          />,
          document.body,
        )}
    </CryptoContext.Provider>
  )
}
