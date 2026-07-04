'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ActionResult = { error?: string; success?: boolean; id?: string }

export async function createCategory(formData: FormData): Promise<ActionResult> {
  const supabase = createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return { error: 'Not authenticated' }

  const name = (formData.get('name') as string)?.trim()
  if (!name) return { error: 'Category name cannot be empty' }

  const { data, error } = await supabase
    .from('categories')
    .insert({ name, user_id: userData.user.id })
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') return { error: 'You already have a category with that name.' }
    return { error: error.message }
  }

  revalidatePath('/categories')
  return { success: true, id: data.id }
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  const supabase = createClient()
  const { error } = await supabase.from('categories').delete().eq('id', categoryId)

  if (error) return { error: error.message }

  revalidatePath('/categories')
  revalidatePath('/')
  return { success: true }
}

export async function getCategoriesWithCounts() {
  const supabase = createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return []

  const { data, error } = await supabase
    .from('categories')
    .select('id, name')
    .eq('user_id', userData.user.id)
    .order('name')

  if (error) return []
  // Note counts are omitted for simplicity; can be added with a RPC if needed
  return data
}
