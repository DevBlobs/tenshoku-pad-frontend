import { useState } from 'react'
import { Editor, rootCtx, defaultValueCtx } from '@milkdown/core'
import { commonmark } from '@milkdown/preset-commonmark'
import { history } from '@milkdown/plugin-history'
import { listener, listenerCtx } from '@milkdown/plugin-listener'
import { Milkdown, MilkdownProvider, useEditor } from '@milkdown/react'
import styles from './MarkdownEditor.module.css'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

function MarkdownEditorContent({ value, onChange }: MarkdownEditorProps) {
  const [content, setContent] = useState(value)
  const [prevValue, setPrevValue] = useState(value)

  if (value !== prevValue) {
    setPrevValue(value)
    setContent(value)
  }

  useEditor((root) =>
    Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, root)
        ctx.set(defaultValueCtx, content)
        ctx.get(listenerCtx).markdownUpdated((_ctx, markdown, prevMarkdown) => {
          if (markdown !== prevMarkdown) {
            onChange(markdown)
            setContent(markdown)
          }
        })
      })
      .use(commonmark)
      .use(history)
      .use(listener),
  )

  return <Milkdown />
}

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  return (
    <MilkdownProvider>
      <div className={styles.root}>
        <MarkdownEditorContent value={value} onChange={onChange} />
      </div>
    </MilkdownProvider>
  )
}
