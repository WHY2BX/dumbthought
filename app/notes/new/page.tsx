import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function NewNotePage() {
  const supabase = createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) redirect('/login')

  const { data, error } = await supabase
    .from('notes')
    .insert({ title: '', body: '', user_id: userData.user.id })
    .select('id')
    .single()

  if (error || !data) redirect('/')

  redirect(`/notes/${data.id}?edit=1`)
}
