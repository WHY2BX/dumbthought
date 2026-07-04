'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus, StickyNote } from 'lucide-react'
import { SearchBar } from './SearchBar'
import { NoteCard, type NoteCardData } from './NoteCard'

export function Dashboard({ notes }: { notes: NoteCardData[] }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!query.trim()) return notes
    const q = query.toLowerCase()
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
    )
  }, [notes, query])

  const pinned = filtered.filter((n) => n.is_pinned)
  const rest = filtered.filter((n) => !n.is_pinned)

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notes</h1>
          <p className="text-xs text-muted mt-0.5">
            {notes.length === 0
              ? 'Start writing'
              : `${notes.length} note${notes.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link
          href="/notes/new"
          aria-label="New note"
          className="w-10 h-10 flex items-center justify-center rounded-full bg-ink text-canvas shadow-card hover:shadow-card-hover active:scale-95 transition-all duration-200"
        >
          <Plus size={20} strokeWidth={2.5} />
        </Link>
      </div>

      <SearchBar value={query} onChange={setQuery} />

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center mt-24 gap-4 animate-scale-in">
          <div className="w-16 h-16 rounded-2xl bg-surface-2 flex items-center justify-center">
            <StickyNote size={28} className="text-muted" strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <p className="text-[15px] font-medium text-ink">
              {notes.length === 0 ? 'No notes yet' : 'Nothing found'}
            </p>
            <p className="text-sm text-muted mt-1">
              {notes.length === 0
                ? 'Tap + to write your first thought'
                : 'Try a different search term'}
            </p>
          </div>
        </div>
      )}

      {/* Pinned section */}
      {pinned.length > 0 && (
        <section className="mb-6 animate-slide-up">
          <h2 className="text-[11px] font-semibold text-muted uppercase tracking-widest mb-2 px-1">
            Pinned
          </h2>
          <div className="rounded-card overflow-hidden border border-line shadow-card divide-y divide-line">
            {pinned.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        </section>
      )}

      {/* Rest */}
      {rest.length > 0 && (
        <section className="animate-slide-up">
          {pinned.length > 0 && (
            <h2 className="text-[11px] font-semibold text-muted uppercase tracking-widest mb-2 px-1">
              All Notes
            </h2>
          )}
          <div className="rounded-card overflow-hidden border border-line shadow-card divide-y divide-line">
            {rest.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
