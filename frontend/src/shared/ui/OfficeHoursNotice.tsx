import clsx from 'clsx'
import { formatHour, useOfficeHours, workingHoursText } from '@/shared/lib/officeHours'

/**
 * El-Kedseen, 2026-12-10 (product owner): shown next to every "send for review" action (profile,
 * documents, job/commercial ads, extra CVs, complaints, suggestions) while the office is outside
 * its working hours — sending still works, review just waits. Renders nothing during working hours.
 */
export function OfficeHoursNotice({ className }: { className?: string }) {
  const { data } = useOfficeHours()
  if (!data || data.isOpenNow) return null

  return (
    <div
      role="status"
      className={clsx('flex flex-col gap-1 rounded-md border border-warning/30 bg-warning/5 p-3', className)}
    >
      <p className="text-sm font-bold text-warning">إحنا دلوقتي برة مواعيد عمل المكتب</p>
      <p className="text-sm text-text">
        مواعيد العمل {workingHoursText(data)}. تقدر تبعت عادي، بس اللي هتبعته مش هيتراجع غير في مواعيد العمل — من
        الساعة {formatHour(data.startHour)}.
      </p>
    </div>
  )
}
