import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/httpClient'
import { useToast } from '@/shared/ui/useToast'

/**
 * El-Kedseen, 2026-12-10 (product owner): the office reviews only during its working hours (Egypt
 * time, every day — default 8 AM to 11 PM, set by the service manager). Anything sent for review
 * outside them still goes through, but the page warns before (OfficeHoursNotice) and after
 * (useAfterHoursToast) that review waits. Whether it's open is decided by the server
 * (GET /api/offices/working-hours), never by this device's clock.
 */
export type OfficeWorkingHours = {
  startHour: number
  endHour: number
  isOpenNow: boolean
  nextOpenAt: string | null
}

export const officeHoursKey = ['officeWorkingHours'] as const

export function useOfficeHours() {
  return useQuery({
    queryKey: officeHoursKey,
    queryFn: () => httpClient.get<OfficeWorkingHours>('/api/offices/working-hours'),
    // Re-checked every minute so a page left open past 11 PM (or before 8 AM) updates by itself.
    refetchInterval: 60_000,
    staleTime: 30_000,
  })
}

/** 8 → "8 صباحًا", 13 → "1 ظهرًا", 23 → "11 مساءً", 0/24 → "12 منتصف الليل". */
export function formatHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24
  if (h === 0) return '12 منتصف الليل'
  if (h === 12) return '12 ظهرًا'
  if (h < 12) return `${h} صباحًا`
  if (h < 17) return `${h - 12} ظهرًا`
  return `${h - 12} مساءً`
}

export function workingHoursText(hours: Pick<OfficeWorkingHours, 'startHour' | 'endHour'>): string {
  return `من ${formatHour(hours.startHour)} لـ ${formatHour(hours.endHour)} بتوقيت مصر`
}

/**
 * Call right after something was sent for review successfully: outside working hours it shows a
 * warning that review starts at the next opening; inside them it does nothing. Re-reads the hours
 * from the server first, so the message matches the moment it was sent.
 */
export function useAfterHoursToast() {
  const toast = useToast()
  const { refetch } = useOfficeHours()
  return () => {
    void refetch().then(({ data }) => {
      if (!data || data.isOpenNow) return
      toast.warning(
        `اتبعت للمكتب، بس إحنا دلوقتي برة مواعيد العمل (${workingHoursText(data)}) — المراجعة هتبدأ من الساعة ${formatHour(data.startHour)}.`,
      )
    })
  }
}
