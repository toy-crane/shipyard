import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database'

export type Comment = Database['public']['Tables']['comments']['Row']
export type CommentInsert = Database['public']['Tables']['comments']['Insert']

export interface CommentWithAuthor extends Comment {
  author_name: string | null
  author_avatar: string | null
}

export async function getComments(
  projectId: number
): Promise<CommentWithAuthor[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('comments')
    .select(
      `
      *,
      profiles:user_id(full_name, avatar_url)
    `
    )
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })

  if (error) throw error
  if (!data) return []

  return data.map((row) => {
    const profile = row.profiles as { full_name: string | null; avatar_url: string | null } | null
    return {
      ...row,
      profiles: undefined,
      author_name: profile?.full_name ?? null,
      author_avatar: profile?.avatar_url ?? null,
    }
  })
}

export async function createComment(
  projectId: number,
  content: string
): Promise<Comment> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const { data, error } = await supabase
    .from('comments')
    .insert({ project_id: projectId, user_id: user.id, content })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteComment(commentId: number): Promise<boolean> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', user.id)

  return !error
}
