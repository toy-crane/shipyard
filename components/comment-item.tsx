'use client'

import { useTransition } from 'react'
import { Trash2Icon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { deleteCommentAction } from '@/app/actions/comments'
import type { CommentWithAuthor } from '@/services/comments'

function getInitials(name: string | null): string {
  if (!name) return 'U'
  return name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface CommentItemProps {
  comment: CommentWithAuthor
  projectId: number
  currentUserId: string | null
}

export function CommentItem({ comment, projectId, currentUserId }: CommentItemProps) {
  const [isPending, startTransition] = useTransition()
  const isOwner = currentUserId === comment.user_id

  const handleDelete = () => {
    startTransition(async () => {
      await deleteCommentAction(comment.id, projectId)
    })
  }

  return (
    <div className="px-4 py-3 border-b last:border-b-0">
      <div className="flex items-start gap-3">
        <Avatar className="size-7 flex-shrink-0">
          <AvatarFallback className="text-xs">{getInitials(comment.author_name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold">{comment.author_name ?? '익명'}</span>
              <span className="text-xs text-muted-foreground">
                {new Date(comment.created_at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}
              </span>
            </div>
            {isOwner && (
              <Button
                variant="outline"
                size="icon"
                className="size-6"
                onClick={handleDelete}
                disabled={isPending}
                aria-label="댓글 삭제"
              >
                <Trash2Icon />
              </Button>
            )}
          </div>
          <p className="text-xs mt-1">{comment.content}</p>
        </div>
      </div>
    </div>
  )
}
