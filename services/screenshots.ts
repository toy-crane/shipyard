import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database'

export type Screenshot = Database['public']['Tables']['project_screenshots']['Row']

const BUCKET = 'screenshots'

export async function uploadScreenshot(
  projectId: number,
  file: File,
  displayOrder: number = 0
): Promise<Screenshot> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const ext = file.name.split('.').pop() ?? 'png'
  const storagePath = `${user.id}/${projectId}/${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { upsert: false })

  if (uploadError) throw uploadError

  const { data, error } = await supabase
    .from('project_screenshots')
    .insert({ project_id: projectId, storage_path: storagePath, display_order: displayOrder })
    .select()
    .single()

  if (error) {
    // 업로드된 파일 정리
    await supabase.storage.from(BUCKET).remove([storagePath])
    throw error
  }

  return data
}

export async function deleteScreenshot(screenshotId: number): Promise<boolean> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  // storage_path 먼저 조회
  const { data: screenshot } = await supabase
    .from('project_screenshots')
    .select('storage_path, project_id')
    .eq('id', screenshotId)
    .single()

  if (!screenshot) return false

  // DB에서 삭제 (RLS가 소유자 검증)
  const { error } = await supabase
    .from('project_screenshots')
    .delete()
    .eq('id', screenshotId)

  if (error) return false

  // Storage에서 파일 삭제
  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove([screenshot.storage_path])

  if (storageError) {
    console.error('[screenshots] Storage 파일 삭제 실패:', screenshot.storage_path, storageError)
  }

  return true
}

export function getScreenshotUrl(storagePath: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${storagePath}`
}
