import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NoteEditor } from '@/components/NoteEditor'

export default async function NotePage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { edit?: string }
}) {
  const supabase = createClient()

  const [{ data: note }, { data: categories }] = await Promise.all([
    supabase
      .from('notes')
      .select('id, title, body, is_pinned, category_id')
      .eq('id', params.id)
      .single(),
    supabase.from('categories').select('id, name').order('name'),
  ])

  if (!note) notFound()

  return (
    <NoteEditor
      note={note}
      categories={categories ?? []}
      startInEditMode={searchParams.edit === '1'}
    />
  )
}
