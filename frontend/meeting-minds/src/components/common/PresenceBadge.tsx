import { cn } from "@/lib/utils"

interface PresenceBadgeProps {
  status?: "online" | "away" | "offline"
  showLabel?: boolean
}

const statusStyles: Record<string, string> = {
  online: "bg-emerald-500",
  away: "bg-amber-400",
  offline: "bg-slate-400",
}

export default function PresenceBadge({ status = "offline" }: PresenceBadgeProps) {
  return (
    <span className={cn("size-2 rounded-full shrink-0", statusStyles[status] || statusStyles.offline)} title={status} />
  )
}
