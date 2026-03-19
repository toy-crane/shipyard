'use client'

import { useRef, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { createCommentAction } from '@/app/actions/comments'
import { CommentItem } from '@/components/comment-item'
import type { CommentWithAuthor } from '@/services/comments'

interface CommentListProps {
  projectId: number
  comments: CommentWithAuthor[]
  currentUserId: string | null
}

export function CommentList({ projectId, comments, currentUserId }: CommentListProps) {
  const [isPending, startTransition] = useTransition()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const router = useRouter()

  const handleTextareaClick = () => {
    if (!currentUserId) {
      router.push('/auth/login')
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const content = textareaRef.current?.value.trim() ?? ''
    if (!content) return

    startTransition(async () => {
      const result = await createCommentAction(projectId, content)
      if (!result.error && textareaRef.current) {
        textareaRef.current.value = ''
        router.refresh()
      }
    })
  }

  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      <div className="px-4 py-3 border-b">
        <h3 className="text-sm font-bold">댓글 ({comments.length})</h3>
      </div>

      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          projectId={projectId}
          currentUserId={currentUserId}
        />
      ))}

      {/* Comment input */}
      <form onSubmit={handleSubmit} className="px-4 py-3">
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            placeholder="댓글을 입력하세요..."
            rows={2}
            className="flex-1 resize-none text-xs"
            onClick={handleTextareaClick}
            readOnly={!currentUserId}
            aria-label="댓글 입력"
          />
          <Button
            type="submit"
            variant="outline"
            className="self-end"
            disabled={isPending || !currentUserId}
          >
            제출
          </Button>
        </div>
      </form>
    </div>
  )
}
