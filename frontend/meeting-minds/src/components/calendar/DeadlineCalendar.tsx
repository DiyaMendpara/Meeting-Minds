import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { AlertCircle, CalendarDays, ChevronLeft, ChevronRight, Clock3, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import {
  formatDayKey,
  formatMonthLabel,
  getCalendarTasks,
  getMonthGrid,
  toDate,
  weekdayLabels,
  type CalendarScope,
  type CalendarTask,
} from "@/components/calendar/calendarUtils"
import { taskService, type Task } from "@/api/services/task.service"
import { adminService, type Employee } from "@/api/services/admin.service"
import { meetingService, type Meeting } from "@/api/services/meeting.service"

type DeadlineCalendarProps = {
  scope: CalendarScope
}

export default function DeadlineCalendar({ scope }: DeadlineCalendarProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const [rawTasks, setRawTasks] = useState<Task[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      taskService.getAll().catch(() => []),
      adminService.getEmployees().catch(() => []),
      meetingService.getAll().catch(() => [])
    ]).then(([tasks, emps, meets]) => {
      setRawTasks(tasks)
      setEmployees(emps)
      setMeetings(meets)
      setIsLoading(false)
    })
  }, [])

  const calendarTasks = useMemo(() => {
    return getCalendarTasks(scope, rawTasks, employees, meetings, user?.email)
  }, [scope, rawTasks, employees, meetings, user?.email])

  const tasksByDay = useMemo(() => {
    return calendarTasks.reduce<Record<string, CalendarTask[]>>((accumulator, task) => {
      const parsedDeadline = toDate(task.deadline)
      if (!parsedDeadline) return accumulator

      const key = formatDayKey(parsedDeadline)
      accumulator[key] = accumulator[key] || []
      accumulator[key].push(task)
      return accumulator
    }, {})
  }, [calendarTasks])

  const monthGrid = useMemo(() => getMonthGrid(currentMonth), [currentMonth])

  const summary = useMemo(() => {
    if (isLoading) return { total: 0, overdue: 0, dueThisMonth: 0, dueToday: 0 }
    const month = currentMonth.getMonth()
    const year = currentMonth.getFullYear()
    const currentMonthTasks = calendarTasks.filter((task) => {
      const deadline = toDate(task.deadline)
      return deadline ? deadline.getMonth() === month && deadline.getFullYear() === year : false
    })

    return {
      total: calendarTasks.length,
      overdue: calendarTasks.filter((task) => task.isOverdue).length,
      dueThisMonth: currentMonthTasks.length,
      dueToday: tasksByDay[formatDayKey(new Date())]?.length || 0,
    }
  }, [calendarTasks, currentMonth, tasksByDay, isLoading])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Calendar</h2>
          <p className="text-muted-foreground">
            Compact deadline view. Click any date to open its task list on a separate page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="min-w-40 text-center text-sm font-semibold text-primary">{formatMonthLabel(currentMonth)}</div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border bg-muted/20 p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Tracked deadlines</span>
            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <CalendarDays className="size-4 text-primary" />
            </div>
          </div>
          <div className="text-2xl font-black">{summary.total}</div>
        </div>
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-red-600/70 dark:text-red-300/70">Overdue</span>
            <div className="size-8 rounded-lg bg-red-500/10 flex items-center justify-center">
              <AlertCircle className="size-4 text-red-600 dark:text-red-300" />
            </div>
          </div>
          <div className="text-2xl font-black text-red-600 dark:text-red-300">{summary.overdue}</div>
        </div>
        <div className="rounded-2xl border bg-muted/20 p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Due this month</span>
            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Clock3 className="size-4 text-primary" />
            </div>
          </div>
          <div className="text-2xl font-black">{summary.dueThisMonth}</div>
        </div>
        <div className="rounded-2xl border bg-muted/20 p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Due today</span>
            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <AlertCircle className="size-4 text-primary" />
            </div>
          </div>
          <div className="text-2xl font-black">{summary.dueToday}</div>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <div className={`rounded-2xl border overflow-hidden shadow-sm ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-bold">Deadline view</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Each date shows only the task count. Open the date to view full task details.</p>
        </div>
        <div className="p-6 space-y-6 overflow-x-auto">
          <div className="min-w-[600px] space-y-6">
            <div
              className="grid gap-4 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground opacity-60"
              style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
            >
              {weekdayLabels.map((label) => (
                <div key={label} className="py-0.5">
                  {label}
                </div>
              ))}
            </div>
            <div
              className="grid gap-4"
              style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
            >
              {monthGrid.map((day) => {
                const dayKey = formatDayKey(day)
                const dayTasks = tasksByDay[dayKey] || []
                const isCurrentMonth = day.getMonth() === currentMonth.getMonth()
                const hasOverdue = dayTasks.some((task) => task.isOverdue)
                const isToday = dayKey === formatDayKey(new Date())

                return (
                  <button
                    key={dayKey}
                    type="button"
                    onClick={() => navigate(`/${scope}/calendar/${dayKey}`)}
                    className={`group relative h-16 rounded-xl border-2 p-2 text-left transition-all hover:scale-[1.03] hover:shadow-md ${hasOverdue
                      ? "border-red-500/25 bg-red-500/5 hover:border-red-500/50"
                      : isToday
                        ? "border-primary/30 bg-primary/5 hover:border-primary/60"
                        : "border-border/60 bg-background/40 hover:border-primary/40"
                      } ${isCurrentMonth ? "" : "opacity-30"}`}
                  >
                    <div className="flex h-full flex-col justify-between">
                      <span
                        className={`text-xs font-bold leading-none ${hasOverdue
                          ? "text-red-600 dark:text-red-400"
                          : isToday ? "text-primary" : "text-muted-foreground"
                          }`}
                      >
                        {day.getDate()}
                      </span>

                      {dayTasks.length > 0 && (
                        <div className="flex justify-end">
                          <span className={`flex size-6 items-center justify-center rounded-full text-[10px] font-black shadow-sm ${
                            hasOverdue ? "bg-red-500 text-white" : "bg-primary text-white"
                          }`}>
                            {dayTasks.length}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
