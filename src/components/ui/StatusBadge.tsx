import type { BookingStatus, UnitStatus } from '../../types/database'
import { LABEL_STATUS, LABEL_UNIT } from '../../lib/labels'

const gaya: Record<BookingStatus | UnitStatus, string> = {
  pending: 'border-control text-ink bg-surface', paid: 'border-ink text-ink bg-surface', confirmed: 'border-ok text-ok bg-surface',
  ongoing: 'border-ink bg-ink text-white', completed: 'border-ok bg-ok text-white', cancelled: 'border-control text-muted bg-sunk',
  expired: 'border-control text-muted bg-sunk', available: 'border-ok text-ok bg-surface', maintenance: 'border-bad text-bad bg-surface',
  retired: 'border-control text-muted bg-sunk',
}
const dasar = 'inline-flex items-center rounded-control border px-2 py-0.5 text-sm font-semibold whitespace-nowrap'

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`${dasar} ${gaya[status]}`}>{LABEL_STATUS[status]}</span>
}
export function UnitBadge({ status }: { status: UnitStatus }) {
  return <span className={`${dasar} ${gaya[status]}`}>{LABEL_UNIT[status]}</span>
}
export function LateBadge({ hari }: { hari: number }) {
  return <span className={`${dasar} border-bad bg-bad text-white`}>Telat {hari} hari</span>
}
