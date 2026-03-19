'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createProject, updateProject, deleteProject } from '@/services/projects'

export type ActionResult = {
  error?: string
  success?: boolean
}

export async function createProjectAction(formData: {
  title: string
  description?: string | null
  demo_url?: string | null
}): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  if (!formData.title || formData.title.trim() === '') {
    return { error: '제목을 입력해주세요' }
  }

  try {
    await createProject({
      title: formData.title.trim(),
      description: formData.description ?? null,
      demo_url: formData.demo_url ?? null,
    })

    revalidatePath('/')
    return { success: true }
  } catch {
    return { error: '프로젝트 등록에 실패했습니다' }
  }
}

export async function updateProjectAction(
  id: number,
  formData: {
    title: string
    description?: string | null
    demo_url?: string | null
  }
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  if (!formData.title || formData.title.trim() === '') {
    return { error: '제목을 입력해주세요' }
  }

  const updated = await updateProject(id, {
    title: formData.title.trim(),
    description: formData.description ?? null,
    demo_url: formData.demo_url ?? null,
  })

  if (!updated) {
    return { error: '프로젝트 수정에 실패했습니다' }
  }

  revalidatePath('/')
  revalidatePath(`/projects/${id}`)
  return { success: true }
}

export async function deleteProjectAction(id: number): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const success = await deleteProject(id)
  if (!success) {
    return { error: '프로젝트 삭제에 실패했습니다' }
  }

  revalidatePath('/')
  revalidatePath('/my')
  return { success: true }
}
