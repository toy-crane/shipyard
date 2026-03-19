import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getProjects, type SortBy } from '@/services/projects'
import { ProjectList } from '@/components/project-list'
import { SortTabs } from '@/components/sort-tabs'

interface PageProps {
  searchParams: Promise<{ sort?: string }>
}

const VALID_SORTS: SortBy[] = ['latest', 'upvotes', 'comments']

function toSortBy(raw: string | undefined): SortBy {
  if (raw && (VALID_SORTS as string[]).includes(raw)) return raw as SortBy
  return 'latest'
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams
  const sortBy = toSortBy(params.sort)

  const projects = await getProjects({ sortBy })

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <Suspense>
        <SortTabs current={sortBy} />
      </Suspense>
      <ProjectList projects={projects} />
    </main>
  )
}
