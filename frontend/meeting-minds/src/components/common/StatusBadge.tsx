
export type StatusType = "active" | "inactive" | "pending" | "completed" | "overdue" | "in progress" | "high" | "medium" | "low" | "logged"

interface StatusBadgeProps {
  status: string
  className?: string
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase() as StatusType

  const getStatusStyles = (s: StatusType) => {
    switch (s) {
      case "active":
      case "completed":
        return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
      case "inactive":
      case "overdue":
        return "bg-rose-500/15 text-rose-500 dark:text-rose-400"
      case "pending":
        return "bg-amber-500/15 text-amber-600 dark:text-amber-400"
      case "in progress":
        return "bg-blue-500/15 text-blue-600 dark:text-blue-400"
      case "high":
        return "bg-rose-500/15 text-rose-600 dark:text-rose-400"
      case "medium":
        return "bg-amber-500/15 text-amber-600 dark:text-amber-400"
      case "low":
        return "bg-slate-500/15 text-slate-600 dark:text-slate-400"
      case "logged":
        return "bg-purple-500/15 text-purple-600 dark:text-purple-400"
      default:
        return "bg-slate-500/10 text-slate-500"
    }
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusStyles(normalizedStatus)} ${className}`}>
      {status}
    </span>
  )
}
