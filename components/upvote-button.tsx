'use client'

import { useState, useTransition } from 'react'
import { ChevronUpIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toggleUpvoteAction } from '@/app/actions/upvotes'

interface UpvoteButtonProps {
  projectId: number
  initialCount: number
  initialUpvoted: boolean
  disabled?: boolean
}

export function UpvoteButton({
  projectId,
  initialCount,
  initialUpvoted,
  disabled = false,
}: UpvoteButtonProps) {
  const [count, setCount] = useState(initialCount)
  const [upvoted, setUpvoted] = useState(initialUpvoted)
  const [isPending, startTransition] = useTransition()

  const handleClick = () => {
    if (disabled || isPending) return
    startTransition(async () => {
      const result = await toggleUpvoteAction(projectId)
      if (!result.error && result.count !== undefined) {
        setCount(result.count)
        setUpvoted(result.upvoted ?? !upvoted)
      }
    })
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isPending}
      aria-label="업보트"
      aria-pressed={upvoted}
      className={cn(
        'border rounded-lg px-4 py-2 flex flex-col items-center gap-0.5 transition-colors',
        upvoted
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-background hover:bg-accent',
        (disabled || isPending) && 'opacity-50 cursor-not-allowed'
      )}
    >
      <ChevronUpIcon className="size-[18px]" />
      <span className="text-sm font-bold">{count}</span>
    </button>
  )
}
