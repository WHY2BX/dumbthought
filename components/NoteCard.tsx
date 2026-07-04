'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { clsx } from 'clsx'
import { Pin, Trash2, ChevronRight } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import { deleteNote, togglePinNote } from '@/lib/actions/notes'

export type NoteCardData = {
  id: string
  title: string
  body: string
  is_pinned: boolean
  updated_at: string
  category_name?: string | null
}

const ACTION_WIDTH = 72 // px per action button
const MAX_SWIPE = ACTION_WIDTH * 2

export function NoteCard({ note }: { note: NoteCardData }) {
  const [translateX, setTranslateX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startX = useRef(0)
  const startTranslate = useRef(0)

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX
    startTranslate.current = translateX
    setDragging(true)
  }

  function onTouchMove(e: React.TouchEvent) {
    const delta = e.touches[0].clientX - startX.current
    let next = startTranslate.current + delta
    next = Math.max(-MAX_SWIPE, Math.min(MAX_SWIPE, next))
    setTranslateX(next)
  }

  function onTouchEnd() {
    setDragging(false)
    if (translateX <= -ACTION_WIDTH / 2) setTranslateX(-MAX_SWIPE)
    else if (translateX >= ACTION_WIDTH / 2) setTranslateX(MAX_SWIPE)
    else setTranslateX(0)
  }

  async function handleDelete() {
    if (!confirm('Delete this note? This cannot be undone.')) {
      setTranslateX(0)
      return
    }
    const result = await deleteNote(note.id)
    if (result.error) toast.error(result.error)
    else toast.success('Note deleted')
  }

  async function handlePinToggle() {
    const result = await togglePinNote(note.id, !note.is_pinned)
    if (result.error) toast.error(result.error)
    else toast.success(note.is_pinned ? 'Unpinned' : 'Pinned')
    setTranslateX(0)
  }

  const preview = note.body.replace(/[#*_`>~-]/g, '').trim().slice(0, 100)

  return (
    <div className="relative overflow-hidden swipe-row select-none bg-surface">
      {/* Left action: Pin */}
      <div className="absolute inset-y-0 left-0 flex">
        <button
          onClick={handlePinToggle}
          className="w-[72px] flex flex-col items-center justify-center gap-1 bg-ink text-canvas text-[11px] font-medium"
        >
          <Pin size={15} fill={note.is_pinned ? 'currentColor' : 'none'} />
          {note.is_pinned ? 'Unpin' : 'Pin'}
        </button>
      </div>

      {/* Right action: Delete */}
      <div className="absolute inset-y-0 right-0 flex">
        <button
          onClick={handleDelete}
          className="w-[72px] flex flex-col items-center justify-center gap-1 bg-danger text-white text-[11px] font-medium"
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>

      {/* Foreground card row */}
      <Link
        href={`/notes/${note.id}`}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={(e) => {
          if (Math.abs(translateX) > 4) e.preventDefault()
        }}
        style={{
          transform: `translateX(${translateX}px)`,
          transition: dragging ? 'none' : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative flex items-center gap-3 bg-surface px-4 py-4 group"
      >
        {/* Pin indicator dot */}
        {note.is_pinned && (
          <Pin
            size={11}
            className="absolute top-2.5 right-10 text-muted/60"
            fill="currentColor"
          />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-medium text-[15px] truncate text-ink">
              {note.title || 'Untitled Note'}
            </h3>
            <ChevronRight
              size={14}
              className="text-muted/40 shrink-0 group-hover:text-muted transition-colors duration-150"
            />
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[12px] text-muted">
              {formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })}
            </span>
            {note.category_name && (
              <>
                <span className="text-muted/40 text-[12px]">·</span>
                <span className="text-[11px] text-muted bg-surface-2 px-2 py-0.5 rounded-pill font-medium">
                  {note.category_name}
                </span>
              </>
            )}
          </div>

          {/* Preview line */}
          {preview && (
            <p className="text-[13px] text-muted/70 mt-1.5 truncate leading-snug">
              {preview}
            </p>
          )}
        </div>
      </Link>
    </div>
  )
}
