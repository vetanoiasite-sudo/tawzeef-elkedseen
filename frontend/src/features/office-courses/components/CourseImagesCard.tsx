import { useRef, useState } from 'react'
import clsx from 'clsx'
import { ApiError } from '@/shared/api/types'
import type { OfficeCourse } from '@/shared/lib/officeCourses'
import { courseImageSrc } from '@/shared/lib/officeCourses'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { useToast } from '@/shared/ui/useToast'
import { useAddOfficeCourseImage, useDeleteOfficeCourseImage, useSetOfficeCourseCover } from '../api/officeCourses.queries'

const MAX_IMAGES = 10

/** El-Kedseen 2026-12-10: the course's photos — the first is the cover on the card and page. */
export function CourseImagesCard({ course, readOnly }: { course: OfficeCourse; readOnly: boolean }) {
  const toast = useToast()
  const input = useRef<HTMLInputElement>(null)
  const add = useAddOfficeCourseImage(course.id)
  const remove = useDeleteOfficeCourseImage(course.id)
  const cover = useSetOfficeCourseCover(course.id)
  const [uploading, setUploading] = useState(false)

  async function upload(files: FileList | null) {
    if (!files) return
    setUploading(true)
    try {
      const room = MAX_IMAGES - course.images.length
      for (const file of Array.from(files).slice(0, room)) {
        await add.mutateAsync(file)
      }
      if (files.length > room) toast.error(`أقصى عدد صور ${MAX_IMAGES} — اترفع ${Math.max(room, 0)} بس.`)
    } catch (e) {
      toast.error(e instanceof ApiError ? (e.messages[0] ?? 'مقدرناش نرفع الصورة.') : 'مقدرناش نرفع الصورة.')
    } finally {
      setUploading(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-content-primary">صور الكورس</h2>
          <p className="text-xs text-content-tertiary">لحد {MAX_IMAGES} صور (JPG أو PNG أو WEBP). أول صورة هي الغلاف.</p>
        </div>
        {!readOnly && (
          <>
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => void upload(e.target.files)}
            />
            <Button
              variant="secondary"
              disabled={uploading || course.images.length >= MAX_IMAGES}
              loading={uploading}
              loadingText="جارِ الرفع..."
              onClick={() => input.current?.click()}
            >
              إضافة صور
            </Button>
          </>
        )}
      </div>

      {course.images.length === 0 ? (
        <p className="rounded-200 bg-surface-muted p-4 text-center text-sm text-content-tertiary">لسه مفيش صور.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {course.images.map((img, i) => (
            <div key={img.id} className={clsx('flex min-w-0 flex-col gap-1.5 rounded-200 border p-1.5', i === 0 ? 'border-brand' : 'border-border-primary')}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-100 bg-surface-muted">
                <img src={courseImageSrc(img.url)!} alt="" className="size-full object-cover" />
                {i === 0 && <span className="absolute start-1.5 top-1.5 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">الغلاف</span>}
              </div>
              {!readOnly && (
                <div className="flex flex-wrap gap-1">
                  {i !== 0 && (
                    <Button size="sm" variant="ghost" className="flex-1" disabled={cover.isPending} onClick={() => cover.mutate(img.id)}>
                      اجعلها الغلاف
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex-1 text-danger"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm('تمسح الصورة دي؟')) remove.mutate(img.id)
                    }}
                  >
                    مسح
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
