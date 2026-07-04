import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NoteCard } from '@/components/NoteCard'

export default async function CategoryFilteredPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createClient()

  const [{ data: category }, { data: notes }] = await Promise.all([
    supabase.from('categories').select('id, name').eq('id', params.id).single(),
    supabase
      .from('notes')
      .select('id, title, body, is_pinned, updated_at')
      .eq('category_id', params.id)
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false }),
  ])

  return (
    <div>
      <Link href="/categories" className="inline-flex items-center gap-1 text-sm text-muted mb-3">
        <ChevronLeft size={16} /> Categories
      </Link>
      <h1 className="text-2xl font-semibold mb-4">{category?.name ?? 'Category'}</h1>

      {!notes || notes.length === 0 ? (
        <p className="text-center text-muted text-sm mt-16">No notes in this category yet.</p>
      ) : (
        <div className="rounded-card overflow-hidden border border-line">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  )
}
