'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field'
import { Dropzone, DropzoneContent, DropzoneEmptyState } from '@/components/dropzone'
import { useSupabaseUpload } from '@/hooks/use-supabase-upload'
import { updateProjectAction } from '@/app/actions/projects'
import { deleteScreenshotAction, uploadScreenshotAction } from '@/app/actions/screenshots'
import { createProjectWithScreenshotsAction } from '@/app/projects/new/actions'
import type { ProjectWithMeta, Screenshot } from '@/services/projects'

type ProjectFormMode = 'create' | 'edit'

interface ProjectFormProps {
  mode: ProjectFormMode
  project?: ProjectWithMeta
}

export function ProjectForm({ mode, project }: ProjectFormProps) {
  const router = useRouter()
  const [existingScreenshots, setExistingScreenshots] = useState<Screenshot[]>(
    project?.screenshots ?? []
  )
  const remainingSlots = 5 - existingScreenshots.length

  const uploadProps = useSupabaseUpload({
    bucketName: 'screenshots',
    path: `projects/${project?.id ?? 'new'}`,
    maxFiles: remainingSlots > 0 ? remainingSlots : 1,
    allowedMimeTypes: ['image/png', 'image/jpeg'],
  })

  const [titleError, setTitleError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    const title = (formData.get('title') as string) ?? ''
    if (!title.trim()) {
      setTitleError('제목을 입력해주세요')
      return
    }
    setTitleError(null)
    setSubmitting(true)

    if (mode === 'create') {
      // Attach screenshot files to formData
      uploadProps.files
        .filter((f) => f.errors.length === 0)
        .forEach((file) => {
          formData.append('screenshots', file as File)
        })

      const result = await createProjectWithScreenshotsAction(formData)
      if (result.error) {
        setTitleError(result.error)
        setSubmitting(false)
        return
      }
    } else {
      // Edit mode
      const description = (formData.get('description') as string) || null
      const demo_url = (formData.get('demo_url') as string) || null

      const result = await updateProjectAction(project!.id, {
        title: title.trim(),
        description,
        demo_url,
      })

      if (result.error) {
        setTitleError(result.error)
        setSubmitting(false)
        return
      }

      // Upload new screenshots
      if (uploadProps.files.length > 0) {
        await Promise.all(
          uploadProps.files
            .filter((f) => f.errors.length === 0)
            .map((file, idx) =>
              uploadScreenshotAction(
                project!.id,
                file as File,
                existingScreenshots.length + idx
              )
            )
        )
      }
    }

    router.push('/')
    router.refresh()
  }

  async function handleRemoveExistingScreenshot(screenshot: Screenshot) {
    if (!project) return
    const result = await deleteScreenshotAction(screenshot.id, project.id)
    if (result.success) {
      setExistingScreenshots((prev) => prev.filter((s) => s.id !== screenshot.id))
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div className="border rounded-lg overflow-hidden max-w-2xl">
        <div className="px-5 py-3 border-b">
          <h3 className="text-sm font-bold">
            {mode === 'create' ? '새 프로젝트 등록' : '프로젝트 수정'}
          </h3>
        </div>
        <div className="p-5">
          <FieldGroup>
            <Field data-invalid={titleError ? true : undefined}>
              <FieldLabel htmlFor="title">
                제목 <span aria-hidden="true">*</span>
              </FieldLabel>
              <Input
                id="title"
                name="title"
                defaultValue={project?.title ?? ''}
                aria-invalid={titleError ? true : undefined}
                placeholder="프로젝트 제목을 입력하세요"
              />
              {titleError && <FieldError>{titleError}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="description">설명</FieldLabel>
              <Textarea
                id="description"
                name="description"
                defaultValue={project?.description ?? ''}
                rows={4}
                placeholder="프로젝트에 대해 설명해주세요"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="demo_url">데모 URL</FieldLabel>
              <Input
                id="demo_url"
                name="demo_url"
                type="url"
                defaultValue={project?.demo_url ?? ''}
                placeholder="https://example.com"
              />
            </Field>

            <Field>
              <FieldLabel>스크린샷 (최대 5장)</FieldLabel>

              {/* Existing screenshots (edit mode) */}
              {existingScreenshots.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {existingScreenshots.map((screenshot) => (
                    <div key={screenshot.id} className="relative w-20 h-14">
                      <img
                        src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/screenshots/${screenshot.storage_path}`}
                        alt="스크린샷"
                        className="w-full h-full object-cover rounded border"
                      />
                      <button
                        type="button"
                        aria-label="스크린샷 제거"
                        onClick={() => handleRemoveExistingScreenshot(screenshot)}
                        className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Remaining slots info (edit mode) */}
              {mode === 'edit' && existingScreenshots.length > 0 && remainingSlots > 0 && (
                <FieldDescription>{remainingSlots}장 더 가능</FieldDescription>
              )}

              {/* Dropzone for new uploads */}
              {remainingSlots > 0 && (
                <Dropzone {...uploadProps}>
                  <DropzoneEmptyState />
                  <DropzoneContent />
                </Dropzone>
              )}

              {remainingSlots <= 0 && (
                <FieldDescription>
                  최대 5장까지 업로드할 수 있습니다. 기존 스크린샷을 삭제하면 더 추가할 수 있습니다.
                </FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </div>
        <div className="flex justify-end gap-2 px-5 py-3 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={submitting}
          >
            취소
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? '처리 중...' : mode === 'create' ? '등록' : '저장'}
          </Button>
        </div>
      </div>
    </form>
  )
}
