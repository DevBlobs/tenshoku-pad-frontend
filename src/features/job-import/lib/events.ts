export type ImportEventType =
  | 'import_started'
  | 'source_detected'
  | 'parse_succeeded'
  | 'parse_failed'
  | 'manual_fallback_used'
  | 'import_completed'

export type ImportEventHandler = (type: ImportEventType, data: Record<string, unknown>) => void

const handlers: ImportEventHandler[] = []

export function emitImportEvent(type: ImportEventType, data: Record<string, unknown> = {}): void {
  if (import.meta.env.DEV) {
    console.log(`[job-import] ${type}`, data)
  }
  handlers.forEach((h) => {
    try {
      h(type, data)
    } catch {
      // handler errors must not break the import flow
    }
  })
}

export function onImportEvent(handler: ImportEventHandler): () => void {
  handlers.push(handler)
  return () => {
    const idx = handlers.indexOf(handler)
    if (idx !== -1) handlers.splice(idx, 1)
  }
}
