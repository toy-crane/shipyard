import { createClient } from '@/lib/supabase/server'

export async function toggleUpvote(
  projectId: number
): Promise<{ upvoted: boolean; count: number }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  // 본인 프로젝트 업보트 방지
  const { data: project } = await supabase
    .from('projects')
    .select('user_id')
    .eq('id', projectId)
    .single()

  if (project?.user_id === user.id) {
    throw new Error('Cannot upvote own project')
  }

  // 이미 업보트했는지 확인
  const { data: existing } = await supabase
    .from('upvotes')
    .select('id')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (existing) {
    // 업보트 취소
    await supabase
      .from('upvotes')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', user.id)
  } else {
    // 업보트 추가
    await supabase
      .from('upvotes')
      .insert({ project_id: projectId, user_id: user.id })
  }

  const { count } = await supabase
    .from('upvotes')
    .select('*', { count: 'exact', head: true })
    .eq('project_id', projectId)

  return { upvoted: !existing, count: count ?? 0 }
}

export async function getUpvoteCount(projectId: number): Promise<number> {
  const supabase = await createClient()

  const { count } = await supabase
    .from('upvotes')
    .select('*', { count: 'exact', head: true })
    .eq('project_id', projectId)

  return count ?? 0
}
