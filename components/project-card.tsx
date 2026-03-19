import Link from 'next/link'
import Image from 'next/image'
import { ChevronUpIcon, ImageIcon, MessageSquareIcon } from 'lucide-react'
import type { ProjectWithMeta } from '@/services/projects'
import { getScreenshotUrl, isLocalUrl } from '@/lib/utils'

interface ProjectCardProps {
  project: ProjectWithMeta
  actions?: React.ReactNode
}

export function ProjectCard({ project, actions }: ProjectCardProps) {
  const thumbnail = project.screenshots?.[0]
  const thumbnailUrl = thumbnail ? getScreenshotUrl(thumbnail.storage_path) : null

  return (
    <div className="group flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-muted/50 transition-colors">
      {/* Thumbnail */}
      <Link
        href={`/projects/${project.id}`}
        className="size-14 rounded-lg overflow-hidden bg-muted flex-shrink-0 flex items-center justify-center border"
      >
        {thumbnailUrl ? (
          <Image
            src={thumbnailUrl}
            alt={project.title}
            width={56}
            height={56}
            className="size-full object-cover"
            unoptimized={isLocalUrl(thumbnailUrl)}
          />
        ) : (
          <ImageIcon className="size-5 text-muted-foreground" />
        )}
      </Link>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <Link href={`/projects/${project.id}`}>
          <h3 className="text-sm font-semibold truncate group-hover:underline">{project.title}</h3>
        </Link>
        {project.description && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{project.description}</p>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {actions}

        {/* Comment button */}
        <Link
          href={`/projects/${project.id}`}
          className="border rounded-lg px-3 py-2 flex flex-col items-center gap-0.5 hover:bg-muted transition-colors"
        >
          <MessageSquareIcon className="size-4 text-muted-foreground" />
          <span className="text-xs font-semibold text-muted-foreground">{project.comment_count}</span>
        </Link>

        {/* Upvote button */}
        <Link
          href={`/projects/${project.id}`}
          className="border rounded-lg px-3 py-2 flex flex-col items-center gap-0.5 hover:bg-muted transition-colors"
        >
          <ChevronUpIcon className="size-4" />
          <span className="text-xs font-semibold">{project.upvote_count}</span>
        </Link>
      </div>
    </div>
  )
}
