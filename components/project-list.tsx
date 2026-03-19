import Link from 'next/link'
import { RocketIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/components/project-card'
import type { ProjectWithMeta } from '@/services/projects'

interface ProjectListProps {
  projects: ProjectWithMeta[]
}

export function ProjectList({ projects }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <div className="border-2 border-dashed rounded flex flex-col items-center justify-center p-12 gap-3">
        <RocketIcon className="size-12 text-muted-foreground" />
        <p className="text-sm font-bold text-muted-foreground">등록된 프로젝트가 없습니다</p>
        <p className="text-xs text-muted-foreground">첫 번째 프로젝트를 등록해보세요!</p>
        <Button variant="outline" asChild className="mt-1">
          <Link href="/projects/new">프로젝트 등록하기</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col divide-y">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  )
}
