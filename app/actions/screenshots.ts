'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { uploadScreenshot, deleteScreenshot } from '@/services/screenshots'

export type ScreenshotActionResult = {
  error?: string
  success?: boolean
  storagePath?: string
}

export async function uploadScreenshotAction(
  projectId: number,
  file: File,
  displayOrder: number = 0
): Promise<ScreenshotActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  try {
    const screenshot = await uploadScreenshot(projectId, file, displayOrder)
    revalidatePath(`/projects/${projectId}`)
    return { success: true, storagePath: screenshot.storage_path }
  } catch {
    return { error: '스크린샷 업로드에 실패했습니다' }
  }
}

export async function deleteScreenshotAction(
  screenshotId: number,
  projectId: number
): Promise<ScreenshotActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const success = await deleteScreenshot(screenshotId)
  if (!success) {
    return { error: '스크린샷 삭제에 실패했습니다' }
  }

  revalidatePath(`/projects/${projectId}`)
  return { success: true }
}
