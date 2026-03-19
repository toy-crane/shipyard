'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { toggleUpvote } from '@/services/upvotes'

export type UpvoteResult = {
  error?: string
  upvoted?: boolean
  count?: number
}

export async function toggleUpvoteAction(projectId: number): Promise<UpvoteResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  try {
    const result = await toggleUpvote(projectId)
    revalidatePath(`/projects/${projectId}`)
    revalidatePath('/')
    return { upvoted: result.upvoted, count: result.count }
  } catch (err) {
    const message = err instanceof Error ? err.message : '업보트 처리에 실패했습니다'
    return { error: message }
  }
}
