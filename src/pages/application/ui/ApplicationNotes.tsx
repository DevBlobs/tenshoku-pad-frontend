import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@workos-inc/authkit-react'
import { useCrypto } from '@/shared/lib/crypto'
import { MarkdownEditor } from '@/shared/ui/MarkdownEditor'
import { SavingStatus, type SavingStatusType } from '@/shared/ui/SavingStatus'
import { useTranslation } from '@/shared/i18n'
import { debounce } from '@/shared/lib/debounce'
import { getNotes, createNote, updateNote } from '@/shared/api'
import { decryptData, encryptData, generateDek, encryptDekWithPublicKey } from '@/shared/lib/crypto'
import type { ApiNote } from '@/shared/api'
import './ApplicationNotes.css'

interface ApplicationNotesProps {
  applicationId: string
}

const AUTO_SAVE_DELAY = 1000
const SAVED_DISPLAY_DURATION = 2000

export function ApplicationNotes({ applicationId }: ApplicationNotesProps) {
  const { t } = useTranslation()
  const { getAccessToken } = useAuth()
  const { unlockedPrivateKey, publicKey } = useCrypto()

  const [content, setContent] = useState('')
  const [savingStatus, setSavingStatus] = useState<SavingStatusType>('idle')
  const [errorMessage, setErrorMessage] = useState<string>()
  const [isLoading, setIsLoading] = useState(true)
  const [currentNote, setCurrentNote] = useState<ApiNote | null>(null)
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    if (!unlockedPrivateKey) return

    let cancelled = false
    const pk = unlockedPrivateKey

    async function loadNotes() {
      try {
        setIsLoading(true)
        const token = await getAccessToken()
        const notes = await getNotes(token, applicationId)

        if (cancelled) return

        if (notes.length > 0) {
          const note = notes[0]
          setCurrentNote(note)

          try {
            const decrypted = await decryptData<string>(
              note.encrypted_data,
              note.encrypted_dek,
              pk,
            )
            if (!cancelled) {
              setContent(decrypted)
            }
          } catch (err) {
            console.warn('Failed to decrypt note:', err)
          }
        }
      } catch (err) {
        console.error('Failed to load notes:', err)
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadNotes()

    return () => { cancelled = true }
  }, [applicationId, unlockedPrivateKey, getAccessToken])

  useEffect(() => {
    if (hideTimeoutRef.current !== undefined) {
      clearTimeout(hideTimeoutRef.current)
    }

    if (savingStatus === 'saved') {
      hideTimeoutRef.current = setTimeout(() => {
        setSavingStatus('idle')
      }, SAVED_DISPLAY_DURATION)
    }

    return () => {
      if (hideTimeoutRef.current !== undefined) {
        clearTimeout(hideTimeoutRef.current)
      }
    }
  }, [savingStatus])

  const saveToBackend = useMemo(
    () =>
      debounce(async (newContent: string) => {
        try {
          if (!publicKey || !unlockedPrivateKey) return

          const token = await getAccessToken()
          const dek = generateDek()
          const encrypted_data = await encryptData(newContent, dek)
          const encrypted_dek = await encryptDekWithPublicKey(dek, publicKey)

          if (currentNote) {
            await updateNote(token, applicationId, currentNote.id, {
              encrypted_data,
              encrypted_dek,
            })
          } else {
            const created = await createNote(token, applicationId, {
              encrypted_data,
              encrypted_dek,
            })
            setCurrentNote(created)
          }

          setSavingStatus('saved')
        } catch (error) {
          console.error('Failed to save notes:', error)
          setSavingStatus('error')
          setErrorMessage(t('pages.applicationNotes.saveError'))
        }
      }, AUTO_SAVE_DELAY),
    [applicationId, currentNote, publicKey, unlockedPrivateKey, getAccessToken, t],
  )

  const handleChange = useCallback(
    (newContent: string) => {
      setContent(newContent)
      setSavingStatus('saving')
      saveToBackend(newContent)
    },
    [saveToBackend],
  )

  const handleRetry = useCallback(() => {
    setSavingStatus('saving')
    saveToBackend(content)
  }, [saveToBackend, content])

  useEffect(() => {
    return () => {
      if ('cancel' in saveToBackend) {
        (saveToBackend as { cancel: () => void }).cancel()
      }
    }
  }, [saveToBackend])

  if (isLoading) {
    return (
      <div className="application-notes">
        <div className="application-notes__header">
          <h2>{t('pages.applicationNotes.title')}</h2>
        </div>
        <p>{t('pages.applicationNotes.loading')}</p>
      </div>
    )
  }

  return (
    <div className="application-notes">
      <div className="application-notes__header">
        <h2>{t('pages.applicationNotes.title')}</h2>
        <SavingStatus status={savingStatus} errorMessage={errorMessage} onRetry={handleRetry} />
      </div>
      <MarkdownEditor
        value={content}
        onChange={handleChange}
        placeholder={t('pages.applicationNotes.placeholder')}
      />
    </div>
  )
}
