import { useEffect, useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import {
  formatDeadline,
  formatLongDate,
  formatDayKey,
  getCalendarTasks,
  type CalendarScope,
} from "@/components/calendar/calendarUtils"
import { taskService, type Task } from "@/api/services/task.service"
import { adminService, type Employee } from "@/api/services/admin.service"
import { meetingService, type Meeting } from "@/api/services/meeting.service"

type DeadlineCalendarDayProps = {
  scope: CalendarScope
}

export default function DeadlineCalendarDay({ scope }: DeadlineCalendarDayProps) {
  const { user } = useAuth()
  const { date } = useParams()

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

  const tasks = useMemo(() => {
    if (isLoading) return []
    return getCalendarTasks(scope, rawTasks, employees, meetings, user?.email).filter((task) => {
      const deadline = task.deadline ? formatDayKey(new Date(task.deadline)) : null
      return deadline === date
    })
  }, [date, scope, user?.email, rawTasks, employees, meetings, isLoading])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={`/${scope}/calendar`}><ArrowLeft className="size-4" /></Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Calendar Tasks</h2>
          <p className="text-muted-foreground">{formatLongDate(date || null)}</p>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <div className={`rounded-2xl border overflow-hidden shadow-sm ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-bold">Tasks for {formatLongDate(date || null)}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{tasks.length} task{tasks.length === 1 ? "" : "s"} scheduled on this deadline date.</p>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className={`mm-row-hover rounded-2xl border p-5 transition-all ${task.isOverdue ? "border-red-500/25 bg-red-500/5" : "border-border/60 bg-card/30"}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-base font-bold leading-tight">{task.title}</p>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{task.meetingTitle}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest border ${
                        task.displayStatus === "Completed"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          : task.displayStatus === "Overdue"
                            ? "bg-red-500/10 text-red-600 border-red-500/20"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                      }`}
                    >
                      {task.displayStatus}
                    </span>
                  </div>

                  <div className="mt-6 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4 pt-4 border-t border-border/40">
                    {scope === "admin" ? (
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-60">Assignee</span>
                        <p className="font-semibold mt-1">{task.assigneeName}</p>
                      </div>
                    ) : null}
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-60">Priority</span>
                      <p className="font-semibold mt-1">{task.priority}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-60">Deadline</span>
                      <p className="font-semibold mt-1 text-red-600 dark:text-red-400">{formatDeadline(task.deadline)}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-60">Status</span>
                      <p className="font-semibold mt-1">{task.displayStatus}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-border/60 py-16 text-center">
                <p className="text-sm font-medium text-muted-foreground">No tasks scheduled for this date.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
