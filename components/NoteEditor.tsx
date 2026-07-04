'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ChevronLeft, Pencil, Check, Trash2, Pin } from 'lucide-react'
import { toast } from 'sonner'
import { clsx } from 'clsx'
import { autosaveNote, deleteNote, togglePinNote } from '@/lib/actions/notes'
import { MonochromeDropdown } from '@/components/MonochromeDropdown'

export type CategoryOption = { id: string; name: string }

export type NoteEditorData = {
  id: string
  title: string
  body: string
  is_pinned: boolean
  category_id: string | null
}

const AUTOSAVE_DELAY_MS = 2000

export function NoteEditor({
  note,
  categories,
  startInEditMode = false,
}: {
  note: NoteEditorData
  categories: CategoryOption[]
  startInEditMode?: boolean
}) {
  const router = useRouter()
  const [editMode, setEditMode] = useState(startInEditMode)
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [categoryId, setCategoryId] = useState(note.category_id ?? '')
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')

  const saveTimer = useRef<ReturnType<typeof setTimeout>>()
  const isDirty = useRef(false)

  const save = useCallback(async () => {
    setSaveState('saving')
    const result = await autosaveNote(note.id, {
      title: title.trim() || 'Untitled Note',
      body,
      category_id: categoryId || null,
    })
    if (result.error) toast.error(result.error)
    else {
      setSaveState('saved')
      isDirty.current = false
    }
  }, [note.id, title, body, categoryId])

  useEffect(() => {
    if (!editMode) return
    isDirty.current = true
    setSaveState('idle')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(save, AUTOSAVE_DELAY_MS)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body, categoryId, editMode])

  async function handleDone() {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    if (isDirty.current) await save()
    setEditMode(false)
  }

  async function handleDelete() {
    if (!confirm('Delete this note? This cannot be undone.')) return
    const result = await deleteNote(note.id)
    if (result.error) toast.error(result.error)
    else {
      toast.success('Note deleted')
      router.push('/')
    }
  }

  async function handlePin() {
    const result = await togglePinNote(note.id, !note.is_pinned)
    if (result.error) toast.error(result.error)
    else {
      toast.success(note.is_pinned ? 'Unpinned' : 'Pinned')
      router.refresh()
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink transition-colors duration-150"
        >
          <ChevronLeft size={15} strokeWidth={2} />
          <span>Notes</span>
        </Link>

        <div className="flex items-center gap-1">
          {/* Save state indicator */}
          {editMode && (
            <span
              className={clsx(
                'text-[11px] mr-1 transition-opacity duration-300',
                saveState === 'idle' ? 'opacity-0' : 'opacity-100',
                saveState === 'saving' ? 'text-muted' : 'text-ink/60'
              )}
            >
              {saveState === 'saving' ? 'Saving…' : '✓ Saved'}
            </span>
          )}

          {/* Pin button */}
          <button
            onClick={handlePin}
            aria-label="Pin note"
            className={clsx(
              'w-8 h-8 flex items-center justify-center rounded-full transition-all duration-150',
              note.is_pinned
                ? 'bg-ink text-canvas'
                : 'text-muted hover:text-ink hover:bg-surface-2'
            )}
          >
            <Pin size={15} fill={note.is_pinned ? 'currentColor' : 'none'} />
          </button>

          {/* Delete button */}
          <button
            onClick={handleDelete}
            aria-label="Delete note"
            className="w-8 h-8 flex items-center justify-center rounded-full text-muted hover:text-danger hover:bg-danger/10 transition-all duration-150"
          >
            <Trash2 size={15} />
          </button>

          {/* Edit / Done */}
          <button
            onClick={editMode ? handleDone : () => setEditMode(true)}
            className={clsx(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-[13px] font-medium transition-all duration-150',
              editMode
                ? 'bg-ink text-canvas'
                : 'bg-surface-2 text-ink hover:bg-surface'
            )}
          >
            {editMode ? (
              <>
                <Check size={13} strokeWidth={2.5} /> Done
              </>
            ) : (
              <>
                <Pencil size={13} /> Edit
              </>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      {editMode ? (
        <div className="space-y-4 animate-fade-in">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full text-2xl font-semibold outline-none bg-transparent placeholder:text-muted/50 text-ink"
            autoFocus={startInEditMode}
          />

          {/* Category picker */}
          <MonochromeDropdown
            items={[
              { value: '', label: 'No category' },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
            selected={categoryId}
            onChange={setCategoryId}
          />

          <div className="h-px bg-line" />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={'Write in Markdown…\n# Heading\n**bold** _italic_\n- list item\n`code`'}
            rows={18}
            className="w-full text-[15px] leading-relaxed outline-none bg-transparent placeholder:text-muted/40 resize-none font-mono text-ink"
          />
        </div>
      ) : (
        <div className="animate-fade-in">
          <h1 className="text-2xl font-semibold mb-2 text-ink">
            {note.title || 'Untitled Note'}
          </h1>
          {categories.find((c) => c.id === note.category_id) && (
            <span className="inline-block text-[11px] text-muted bg-surface-2 border border-line px-2.5 py-1 rounded-pill mb-4 font-medium">
              {categories.find((c) => c.id === note.category_id)?.name}
            </span>
          )}
          <div className="h-px bg-line mb-5" />
          <div className="markdown-body text-ink">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {note.body || '*Empty note — tap Edit to start writing.*'}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
