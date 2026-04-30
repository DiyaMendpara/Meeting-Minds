import type { Task } from "@/api/services/task.service"
import type { Employee } from "@/api/services/admin.service"
import type { Meeting } from "@/api/services/meeting.service"

export type CalendarScope = "admin" | "employee"

export type CalendarTask = {
  id: string
  title: string
  priority: Task["priority"]
  displayStatus: "Pending" | "Completed" | "Overdue"
  deadline: string | null
  assigneeName: string
  meetingTitle: string
  isOverdue: boolean
}

export const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function getTaskDeadline(task: Task) {
  return task.deadline || task.dueDate || null
}

export function toDate(value: string | null) {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function startOfDay(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate())
}

export function isTaskCompleted(task: Task) {
  return task.status === "Completed"
}

export function isTaskOverdue(task: Task) {
  if (task.status === "Overdue") return true
  if (isTaskCompleted(task)) return false

  const deadline = toDate(getTaskDeadline(task))
  if (!deadline) return false

  return startOfDay(deadline).getTime() < startOfDay(new Date()).getTime()
}

export function getDisplayStatus(task: Task): CalendarTask["displayStatus"] {
  if (task.status === "Completed") return "Completed"
  if (task.status === "Overdue" || isTaskOverdue(task)) return "Overdue"
  return "Pending"
}

export function formatDayKey(value: Date) {
  const year = value.getFullYear()
  const month = `${value.getMonth() + 1}`.padStart(2, "0")
  const day = `${value.getDate()}`.padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function formatMonthLabel(value: Date) {
  return value.toLocaleDateString(undefined, { month: "long", year: "numeric" })
}

export function formatDeadline(value: string | null) {
  const parsed = toDate(value)
  return parsed ? parsed.toLocaleDateString() : "TBD"
}

export function formatLongDate(value: string | null) {
  const parsed = toDate(value)
  return parsed
    ? parsed.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : value || "Unknown date"
}

export function getMonthGrid(currentMonth: Date) {
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
  const gridStart = new Date(firstDayOfMonth)
  gridStart.setDate(firstDayOfMonth.getDate() - firstDayOfMonth.getDay())

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(gridStart)
    day.setDate(gridStart.getDate() + index)
    return day
  })
}

export function getCalendarTasks(
  scope: CalendarScope, 
  rawTasks: Task[],
  employees: Employee[],
  meetings: Meeting[],
  userEmail?: string | null
) {
  return rawTasks
    .filter((task) => {
      if (scope === "admin") return true
      if (!userEmail) return false

      return (
        task.assignedTo === userEmail ||
        (task._id && (task.assignedTo === userEmail)) // Generic check for simplicity
      )
    })
    .map<CalendarTask>((task) => {
      const deadline = getTaskDeadline(task)
      const assigneeEmail = task.assignedTo
      const assignee = employees.find((e) => e.email === assigneeEmail)
      const meeting = meetings.find((m) => m.id === task.meetingId || m.id === task.meetingId)

      return {
        id: task.id || task._id || task.title,
        title: task.title,
        priority: task.priority,
        displayStatus: getDisplayStatus(task),
        deadline,
        assigneeName: assignee?.name || task.assignedTo,
        meetingTitle: meeting?.title || "Meeting",
        isOverdue: isTaskOverdue(task),
      }
    })
    .sort((left, right) => {
      const leftDate = toDate(left.deadline)?.getTime() ?? Number.MAX_SAFE_INTEGER
      const rightDate = toDate(right.deadline)?.getTime() ?? Number.MAX_SAFE_INTEGER
      return leftDate - rightDate || left.title.localeCompare(right.title)
    })
}

