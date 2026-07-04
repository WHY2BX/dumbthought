'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { Plus, FolderOpen, ChevronRight, Layers } from 'lucide-react'
import { toast } from 'sonner'
import { createCategory } from '@/lib/actions/categories'

export type CategoryData = {
  id: string
  name: string
  note_count: number
}

export function CategoriesView({ categories }: { categories: CategoryData[] }) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleCreate(formData: FormData) {
    startTransition(async () => {
      const result = await createCategory(formData)
      if (result.error) toast.error(result.error)
      else {
        toast.success('Category created')
        setName('')
        setCreating(false)
      }
    })
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
          <p className="text-xs text-muted mt-0.5">
            {categories.length === 0
              ? 'Organize your notes'
              : `${categories.length} group${categories.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={() => setCreating((v) => !v)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-ink text-canvas shadow-card hover:shadow-card-hover active:scale-95 transition-all duration-200"
          aria-label="New category"
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* Create form */}
      {creating && (
        <form
          action={handleCreate}
          className="flex gap-2 mb-5 animate-slide-up"
        >
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name…"
            autoFocus
            required
            className="flex-1 px-4 py-3 rounded-card bg-surface-2 text-ink text-[14px] placeholder:text-muted outline-none focus:ring-1 focus:ring-line border border-line"
          />
          <button
            type="submit"
            disabled={isPending}
            className="px-5 py-3 rounded-card bg-ink text-canvas text-[13px] font-medium disabled:opacity-50 hover:bg-ink/90 transition-colors"
          >
            {isPending ? '…' : 'Add'}
          </button>
        </form>
      )}

      {/* Empty state */}
      {categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-24 gap-4 animate-scale-in">
          <div className="w-16 h-16 rounded-2xl bg-surface-2 flex items-center justify-center">
            <Layers size={28} className="text-muted" strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <p className="text-[15px] font-medium text-ink">No categories yet</p>
            <p className="text-sm text-muted mt-1">Tap + to create your first group</p>
          </div>
        </div>
      ) : (
        <div className="rounded-card overflow-hidden border border-line shadow-card divide-y divide-line animate-slide-up">
          {categories.map((cat, i) => (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className="flex items-center gap-3 px-4 py-3.5 bg-surface hover:bg-surface-2 transition-colors duration-150 group"
            >
              {/* Icon */}
              <div className="w-8 h-8 rounded-lg bg-surface-2 flex items-center justify-center shrink-0">
                <FolderOpen size={15} className="text-muted" strokeWidth={1.8} />
              </div>

              {/* Name */}
              <span className="flex-1 text-[15px] font-medium text-ink truncate">
                {cat.name}
              </span>

              {/* Note count badge */}
              <span className="text-[11px] text-muted bg-surface-2 border border-line px-2 py-0.5 rounded-pill font-medium shrink-0">
                {cat.note_count}
              </span>

              <ChevronRight
                size={14}
                className="text-muted/30 group-hover:text-muted transition-colors duration-150 shrink-0"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
