import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ExternalLinkIcon, PencilIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getProjectById } from '@/services/projects'
import { getComments } from '@/services/comments'
import { getScreenshotUrl, getInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { UpvoteButton } from '@/components/upvote-button'
import { ScreenshotCarousel } from '@/components/screenshot-carousel'
import { CommentList } from '@/components/comment-list'
import { DeleteProjectDialog } from '@/components/delete-project-dialog'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id } = await params
  const projectId = parseInt(id, 10)
  if (isNaN(projectId)) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [project, comments] = await Promise.all([
    getProjectById(projectId),
    getComments(projectId),
  ])

  if (!project) notFound()

  const isOwner = user?.id === project.user_id
  const screenshotUrls = project.screenshots
    .sort((a, b) => a.display_order - b.display_order)
    .map((s) => getScreenshotUrl(s.storage_path))

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Shipyard</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{project.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col @md:flex-row gap-6">
        <div className="flex-1 min-w-0">
          {/* Title & Meta */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-lg font-bold">{project.title}</h1>
              <div className="flex items-center gap-3 mt-1">
                {project.author && (
                  <div className="flex items-center gap-1">
                    <Avatar className="size-6">
                      <AvatarImage src={project.author.avatar_url ?? undefined} alt={project.author.full_name ?? '사용자'} />
                      <AvatarFallback className="text-xs">{getInitials(project.author.full_name)}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs">{project.author.full_name}</span>
                  </div>
                )}
                <span className="text-xs text-muted-foreground">
                  {new Date(project.created_at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isOwner && (
                <>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/projects/${project.id}/edit`}>
                      <PencilIcon size={14} />
                      수정
                    </Link>
                  </Button>
                  <DeleteProjectDialog
                    projectId={project.id}
                    projectTitle={project.title}
                  />
                </>
              )}
              <UpvoteButton
                projectId={project.id}
                initialCount={project.upvote_count}
                initialUpvoted={project.is_upvoted ?? false}
                disabled={isOwner}
              />
            </div>
          </div>

          {/* Screenshots carousel */}
          <div className="mb-8">
            <ScreenshotCarousel urls={screenshotUrls} title={project.title} />
          </div>

          {/* Description */}
          {project.description && (
            <div className="border rounded-lg p-4 mb-6 bg-background">
              <h3 className="text-sm font-bold mb-2">설명</h3>
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{project.description}</p>
            </div>
          )}

          {/* Demo Link */}
          {project.demo_url && (
            <div className="border rounded-lg p-4 mb-8 bg-background">
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-medium hover:underline"
              >
                <ExternalLinkIcon className="size-4 text-muted-foreground" />
                {project.demo_url}
              </a>
            </div>
          )}

          {/* Comments */}
          <CommentList
            projectId={project.id}
            comments={comments}
            currentUserId={user?.id ?? null}
          />
        </div>
      </div>
    </main>
  )
}
