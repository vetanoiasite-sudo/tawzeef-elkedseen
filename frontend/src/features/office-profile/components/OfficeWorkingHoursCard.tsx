import { useState } from 'react'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { Select } from '@/shared/ui/Select'
import { useToast } from '@/shared/ui/useToast'
import { formatHour, useOfficeHours, workingHoursText } from '@/shared/lib/officeHours'
import { useUpdateOfficeWorkingHours } from '../api/officeProfile.queries'
import type { OfficeProfile } from '../types/officeProfile.types'

const START_HOURS = Array.from({ length: 24 }, (_, h) => h)
const END_HOURS = Array.from({ length: 24 }, (_, h) => h + 1)

/**
 * El-Kedseen, 2026-12-10 (product owner): the office's working hours (Egypt time, every day,
 * default 8 AM–11 PM). Anything sent for review outside them warns the sender that review waits.
 * Every office member sees them; only the service manager (مدير الخدمة) changes them — the server
 * checks that too.
 */
export function OfficeWorkingHoursCard({ office }: { office: OfficeProfile }) {
  const toast = useToast()
  const isServiceManager = useSessionStore((s) => s.user?.role === 'OfficeAdmin')
  const { data: now } = useOfficeHours()
  const update = useUpdateOfficeWorkingHours()
  const [start, setStart] = useState(office.workingHoursStart)
  const [end, setEnd] = useState(office.workingHoursEnd)
  const changed = start !== office.workingHoursStart || end !== office.workingHoursEnd
  const valid = start < end

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-text">مواعيد العمل</h2>
        <p className="text-sm text-text-muted">
          {workingHoursText({ startHour: office.workingHoursStart, endHour: office.workingHoursEnd })}، كل يوم. اللي
          يتبعت للمراجعة برة المواعيد دي بيظهر لصاحبه تنبيه إن المراجعة هتبدأ في مواعيد العمل.
        </p>
        {now && (
          <p className={now.isOpenNow ? 'text-sm font-semibold text-success' : 'text-sm font-semibold text-warning'}>
            {now.isOpenNow ? 'المكتب دلوقتي في مواعيد العمل.' : 'المكتب دلوقتي برة مواعيد العمل.'}
          </p>
        )}
      </div>

      {isServiceManager ? (
        <div className="flex flex-col gap-3 border-t border-border-primary pt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select id="workingHoursStart" label="من الساعة" value={start} onChange={(e) => setStart(Number(e.target.value))}>
              {START_HOURS.map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </Select>
            <Select id="workingHoursEnd" label="لحد الساعة" value={end} onChange={(e) => setEnd(Number(e.target.value))}>
              {END_HOURS.map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </Select>
          </div>
          {!valid && <p className="text-sm text-danger">لازم ساعة البداية تكون قبل ساعة النهاية.</p>}
          {update.error instanceof ApiError && <p className="text-sm text-danger">{update.error.messages[0]}</p>}
          <Button
            className="self-start"
            disabled={!changed || !valid || update.isPending}
            loading={update.isPending}
            loadingText="جارِ الحفظ..."
            onClick={() =>
              update.mutate(
                { startHour: start, endHour: end },
                { onSuccess: () => toast.success('اتحفظت مواعيد العمل.') },
              )
            }
          >
            حفظ المواعيد
          </Button>
        </div>
      ) : (
        <p className="text-xs text-content-tertiary">مدير الخدمة بس هو اللي يقدر يغيّر مواعيد العمل.</p>
      )}
    </Card>
  )
}
