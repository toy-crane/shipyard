import { redirect } from 'next/navigation'
import Link from 'next/link'
import { PencilIcon, PlusIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getMyProjects } from '@/services/projects'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/components/project-card'
import { DeleteProjectDialog } from '@/components/delete-project-dialog'

export default async function MyPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const projects = await getMyProjects(user.id)

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold">내 프로젝트</h1>
          <p className="text-xs mt-1 text-muted-foreground">내가 등록한 프로젝트를 관리합니다</p>
        </div>
        <Button asChild size="sm">
          <Link href="/projects/new">
            <PlusIcon size={14} />
            프로젝트 등록
          </Link>
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg flex flex-col items-center justify-center p-12 gap-3 text-muted-foreground">
          <p className="text-sm font-bold">등록된 프로젝트가 없습니다</p>
          <p className="text-xs">첫 번째 프로젝트를 등록해보세요!</p>
          <Button variant="outline" size="sm" asChild>
            <Link href="/projects/new">프로젝트 등록하기</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              actions={
                <>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/projects/${project.id}/edit`}>
                      <PencilIcon size={12} />
                      수정
                    </Link>
                  </Button>
                  <DeleteProjectDialog
                    projectId={project.id}
                    projectTitle={project.title}
                  />
                </>
              }
            />
          ))}
        </div>
      )}
    </main>
  )
}
