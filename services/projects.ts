import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database'

export type Project = Database['public']['Tables']['projects']['Row']
export type ProjectInsert = Database['public']['Tables']['projects']['Insert']
export type ProjectUpdate = Database['public']['Tables']['projects']['Update']
export type Screenshot = Database['public']['Tables']['project_screenshots']['Row']
export type Comment = Database['public']['Tables']['comments']['Row']

export type SortBy = 'latest' | 'upvotes' | 'comments'

export interface ProjectAuthor {
  full_name: string | null
  avatar_url: string | null
}

export interface ProjectWithMeta extends Project {
  upvote_count: number
  comment_count: number
  screenshots: Screenshot[]
  is_upvoted?: boolean
  author: ProjectAuthor | null
}

export async function getProjects({
  sortBy = 'latest',
}: {
  sortBy?: SortBy
} = {}): Promise<ProjectWithMeta[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select(
      `
      *,
      author:profiles(full_name, avatar_url),
      screenshots:project_screenshots(id, storage_path, display_order, created_at, project_id),
      upvote_count:upvotes(count),
      comment_count:comments(count)
    `
    )
    .order('created_at', { ascending: false })

  if (error) throw error
  if (!data) return []

  const projects = data.map((row) => ({
    ...row,
    upvote_count: (row.upvote_count as unknown as { count: number }[])[0]?.count ?? 0,
    comment_count: (row.comment_count as unknown as { count: number }[])[0]?.count ?? 0,
    screenshots: row.screenshots as Screenshot[],
    author: (row.author as unknown as ProjectAuthor | null) ?? null,
  }))

  if (sortBy === 'upvotes') {
    return projects.sort((a, b) => b.upvote_count - a.upvote_count)
  }
  if (sortBy === 'comments') {
    return projects.sort((a, b) => b.comment_count - a.comment_count)
  }
  return projects
}

export async function getProjectById(
  id: number
): Promise<ProjectWithMeta | null> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('projects')
    .select(
      `
      *,
      author:profiles(full_name, avatar_url),
      screenshots:project_screenshots(id, storage_path, display_order, created_at, project_id),
      upvote_count:upvotes(count),
      comment_count:comments(count)
    `
    )
    .eq('id', id)
    .single()

  if (error) return null
  if (!data) return null

  let is_upvoted = false
  if (user) {
    const { data: upvoteData } = await supabase
      .from('upvotes')
      .select('id')
      .eq('project_id', id)
      .eq('user_id', user.id)
      .maybeSingle()
    is_upvoted = !!upvoteData
  }

  return {
    ...data,
    upvote_count: (data.upvote_count as unknown as { count: number }[])[0]?.count ?? 0,
    comment_count: (data.comment_count as unknown as { count: number }[])[0]?.count ?? 0,
    screenshots: data.screenshots as Screenshot[],
    author: (data.author as unknown as ProjectAuthor | null) ?? null,
    is_upvoted,
  }
}

export async function createProject(
  input: Pick<ProjectInsert, 'title' | 'description' | 'demo_url'>
): Promise<Project> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const { data, error } = await supabase
    .from('projects')
    .insert({ ...input, user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateProject(
  id: number,
  input: Pick<ProjectUpdate, 'title' | 'description' | 'demo_url'>
): Promise<Project | null> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const { data, error } = await supabase
    .from('projects')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) return null
  return data
}

export async function deleteProject(id: number): Promise<boolean> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  return !error
}

export async function getMyProjects(userId: string): Promise<ProjectWithMeta[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select(
      `
      *,
      author:profiles(full_name, avatar_url),
      screenshots:project_screenshots(id, storage_path, display_order, created_at, project_id),
      upvote_count:upvotes(count),
      comment_count:comments(count)
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  if (!data) return []

  return data.map((row) => ({
    ...row,
    upvote_count: (row.upvote_count as unknown as { count: number }[])[0]?.count ?? 0,
    comment_count: (row.comment_count as unknown as { count: number }[])[0]?.count ?? 0,
    screenshots: row.screenshots as Screenshot[],
    author: (row.author as unknown as ProjectAuthor | null) ?? null,
  }))
}
