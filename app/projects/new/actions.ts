'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createProject } from '@/services/projects'
import { uploadScreenshot } from '@/services/screenshots'

export type CreateProjectWithScreenshotsResult = {
  error?: string
  projectId?: number
}

export async function createProjectWithScreenshotsAction(
  formData: FormData
): Promise<CreateProjectWithScreenshotsResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const title = (formData.get('title') as string) ?? ''
  const description = (formData.get('description') as string) || null
  const demo_url = (formData.get('demo_url') as string) || null

  if (!title.trim()) {
    return { error: '제목을 입력해주세요' }
  }

  let project
  try {
    project = await createProject({
      title: title.trim(),
      description,
      demo_url,
    })
  } catch {
    return { error: '프로젝트 등록에 실패했습니다' }
  }

  // Upload screenshots
  const screenshots = formData.getAll('screenshots') as File[]
  await Promise.all(
    screenshots
      .filter((f) => f instanceof File && f.size > 0)
      .map((file, idx) => uploadScreenshot(project.id, file, idx).catch(() => null))
  )

  revalidatePath('/')
  return { projectId: project.id }
}
