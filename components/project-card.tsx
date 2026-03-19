import Link from 'next/link'
import Image from 'next/image'
import { ChevronUpIcon, MessageSquareIcon } from 'lucide-react'
import type { ProjectWithMeta } from '@/services/projects'
import { getScreenshotUrl, getInitials, isLocalUrl } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

interface ProjectCardProps {
  project: ProjectWithMeta
  actions?: React.ReactNode
}

export function ProjectCard({ project, actions }: ProjectCardProps) {
  const thumbnail = project.screenshots?.[0]
  const thumbnailUrl = thumbnail ? getScreenshotUrl(thumbnail.storage_path) : null
  const authorName = project.author?.full_name ?? null
  const authorAvatarUrl = project.author?.avatar_url ?? null

  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      <div className="flex flex-col @md:flex-row">
        {/* Thumbnail */}
        <Link
          href={`/projects/${project.id}`}
          className="@md:w-48 w-full h-32 @md:h-auto flex-shrink-0 border-b @md:border-b-0 @md:border-r bg-muted flex items-center justify-center"
        >
          {thumbnailUrl ? (
            <Image
              src={thumbnailUrl}
              alt={project.title}
              width={192}
              height={128}
              className="w-full h-full object-cover"
              unoptimized={isLocalUrl(thumbnailUrl)}
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full">
              <span className="text-muted-foreground text-xs">이미지 없음</span>
            </div>
          )}
        </Link>

        {/* Content */}
        <div className="flex-1 p-4 flex items-center gap-4 min-w-0">
          <div className="flex-1 min-w-0">
            <Link href={`/projects/${project.id}`}>
              <h3 className="text-sm font-bold truncate hover:underline">{project.title}</h3>
            </Link>
            {project.description && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{project.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2">
              {authorName && (
                <div className="flex items-center gap-1">
                  <Avatar className="size-5">
                    <AvatarImage src={authorAvatarUrl ?? undefined} alt={authorName} />
                    <AvatarFallback className="text-[10px]">{getInitials(authorName)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">{authorName}</span>
                </div>
              )}
              <span className="text-xs text-muted-foreground">
                {formatDate(project.created_at)}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <MessageSquareIcon className="size-3" />
                {project.comment_count}
              </span>
            </div>
          </div>

          {/* Upvote display (read-only on list) */}
          <div className="flex flex-col items-center gap-0.5 flex-shrink-0">
            <div className="border rounded-lg px-3 py-2 flex flex-col items-center gap-0.5">
              <ChevronUpIcon className="size-4" />
              <span className="text-sm font-bold">{project.upvote_count}</span>
            </div>
          </div>

          {/* Optional action buttons (for my page) */}
          {actions && (
            <div className="flex items-center gap-2 flex-shrink-0">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
