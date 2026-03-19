'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createComment, deleteComment } from '@/services/comments'

export type CommentActionResult = {
  error?: string
  success?: boolean
}

export async function createCommentAction(
  projectId: number,
  content: string
): Promise<CommentActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  if (!content || content.trim() === '') {
    return { error: '댓글 내용을 입력해주세요' }
  }

  try {
    await createComment(projectId, content.trim())
    revalidatePath(`/projects/${projectId}`)
    return { success: true }
  } catch {
    return { error: '댓글 등록에 실패했습니다' }
  }
}

export async function deleteCommentAction(
  commentId: number,
  projectId: number
): Promise<CommentActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const success = await deleteComment(commentId)
  if (!success) {
    return { error: '댓글 삭제에 실패했습니다' }
  }

  revalidatePath(`/projects/${projectId}`)
  return { success: true }
}
