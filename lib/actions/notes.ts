'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ActionResult = { error?: string; success?: boolean; id?: string }

export async function createNote(formData: FormData): Promise<ActionResult> {
  const supabase = createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return { error: 'Not authenticated' }

  const title = (formData.get('title') as string)?.trim() || 'Untitled Note'
  const body = (formData.get('body') as string) ?? ''
  const category_id = (formData.get('category_id') as string) || null

  const { data, error } = await supabase
    .from('notes')
    .insert({ title, body, category_id, user_id: userData.user.id })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/')
  return { success: true, id: data.id }
}

export async function updateNote(
  noteId: string,
  fields: { title?: string; body?: string; category_id?: string | null }
): Promise<ActionResult> {
  const supabase = createClient()

  const { error } = await supabase.from('notes').update(fields).eq('id', noteId)

  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath(`/notes/${noteId}`)
  return { success: true }
}

// Used by the editor's autosave — same as updateNote but named for clarity
// and intended to be called from a debounced client-side effect.
export async function autosaveNote(
  noteId: string,
  fields: { title?: string; body?: string; category_id?: string | null }
): Promise<ActionResult> {
  return updateNote(noteId, fields)
}

export async function deleteNote(noteId: string): Promise<ActionResult> {
  const supabase = createClient()
  const { error } = await supabase.from('notes').delete().eq('id', noteId)

  if (error) return { error: error.message }

  revalidatePath('/')
  return { success: true }
}

export async function togglePinNote(
  noteId: string,
  nextPinned: boolean
): Promise<ActionResult> {
  const supabase = createClient()

  const { error } = await supabase
    .from('notes')
    .update({ is_pinned: nextPinned })
    .eq('id', noteId)

  if (error) {
    // Postgres raises PIN_LIMIT_REACHED via our trigger — surface it cleanly.
    if (error.message.includes('PIN_LIMIT_REACHED')) {
      return { error: 'You can only pin up to 3 notes. Unpin one first.' }
    }
    return { error: error.message }
  }

  revalidatePath('/')
  return { success: true }
}

export async function searchNotes(query: string) {
  const supabase = createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return []

  const { data, error } = await supabase
    .from('notes')
    .select('id, title, body, is_pinned, updated_at, category_id')
    .eq('user_id', userData.user.id)
    .or(`title.ilike.%${query}%,body.ilike.%${query}%`)
    .order('updated_at', { ascending: false })

  if (error) return []
  return data
}
