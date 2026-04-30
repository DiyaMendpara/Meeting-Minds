import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CalendarPlus } from "lucide-react"
import { meetingService } from "@/api/services/meeting.service"
import { taskService } from "@/api/services/task.service"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function Meetings() {
  const [meetings, setMeetings] = useState<any[]>([])

  useEffect(() => {
    Promise.all([
      meetingService.getAll().catch(() => []),
      taskService.getAll().catch(() => [])
    ]).then(([allMeetings, allTasks]) => {
      const formatted = allMeetings.map((m) => ({
        ...m,
        taskCount: allTasks.filter((t) => t.meetingId === m.id).length,
      })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      
      setMeetings(formatted)
    })
  }, [])

  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Meetings</h2>
          <p className="text-muted-foreground">Create meetings and view meeting history.</p>
        </div>
        <Button className="shrink-0" asChild>
          <Link to="/admin/meetings/create">
            <CalendarPlus className="size-4" />
            Create meeting
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border overflow-hidden">
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-semibold">Meeting history</h3>
          <p className="text-sm text-muted-foreground">View all meetings. Open details or review pending AI drafts.</p>
        </div>
        <div className="p-6 space-y-4">
          {meetings.length > 0 ? meetings.map((meeting) => (
            <div key={meeting.id} className="mm-row-hover flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-5 shadow-sm bg-card/50">
              <Link to={`/admin/meetings/${meeting.id}`} className="min-w-0 flex-1">
                <p className="font-medium text-lg">{meeting.title}</p>
                <p className="text-sm text-muted-foreground">{formatDate(meeting.date)} - {meeting.taskCount} tasks</p>
              </Link>

              <div className="flex items-center gap-3">
                <span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider">{meeting.status}</span>
                {meeting.status === "pending" ? (
                  <Button size="sm" asChild className="rounded-xl shadow-md">
                    <Link to={`/admin/ai-task-review?meetingId=${meeting.id}`}>Review AI</Link>
                  </Button>
                ) : null}
              </div>
            </div>
          )) : (
            <div className="py-12 text-center">
              <p className="text-muted-foreground italic font-medium">No meetings found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
