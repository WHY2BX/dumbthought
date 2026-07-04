import { getCategoriesWithCounts } from '@/lib/actions/categories'
import { CategoriesView } from '@/components/CategoriesView'

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCounts()

  const formatted = categories.map((c: any) => ({
    id: c.id,
    name: c.name,
    note_count: c.note_count,
  }))

  return <CategoriesView categories={formatted} />
}
