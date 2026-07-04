import { createClient } from '@/lib/supabase/server'
import { Dashboard } from '@/components/Dashboard'

export default async function DashboardPage() {
  const supabase = createClient()

  const { data: notes } = await supabase
    .from('notes')
    .select('id, title, body, is_pinned, updated_at, categories(name)')
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false })

  const formatted = (notes ?? []).map((n: any) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    is_pinned: n.is_pinned,
    updated_at: n.updated_at,
    category_name: n.categories?.name ?? null,
  }))

  return <Dashboard notes={formatted} />
}
