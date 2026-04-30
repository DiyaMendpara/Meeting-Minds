import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, ArrowRight } from "lucide-react"
import { meetingService } from "@/api/services/meeting.service"
import { taskService } from "@/api/services/task.service"
import { useAuth } from "@/hooks/useAuth"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function MeetingsHistory() {
  const { user } = useAuth()
  const [meetings, setMeetings] = useState<any[]>([])

  useEffect(() => {
    if (!user) return

    Promise.all([
      meetingService.getAll().catch(() => []),
      taskService.getAll().catch(() => [])
    ]).then(([allMeetings, allTasks]) => {
      const formatted = allMeetings
        .map((m) => ({
          ...m,
          myTaskCount: allTasks.filter((t) => t.meetingId === m.id && t.assignedTo === user.email).length,
        }))
        .filter((m) => m.myTaskCount > 0)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      
      setMeetings(formatted)
    })
  }, [user])

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Meetings history</h2>
        <p className="mt-1 text-muted-foreground">View your meeting entries. Click to see meeting details.</p>
      </div>

      <div className="pt-2">
        <div className="mb-6">
          <div className="flex items-center gap-2 text-lg font-semibold text-primary mb-1">
            <Clock className="size-5" />
            Past meetings
          </div>
          <p className="text-sm text-muted-foreground">Select a meeting to view content and your assigned tasks.</p>
        </div>
        
        <div className="space-y-5">
          {meetings.map((meeting) => (
            <Link key={meeting.id} to={`/employee/meetings/${meeting.id}`} className="group block">
              <div className="mm-row-hover relative flex items-center justify-between rounded-xl border p-5 shadow-sm bg-card/40 backdrop-blur-sm">
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-semibold text-primary">{meeting.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(meeting.date)} - {meeting.myTaskCount} tasks for you
                  </p>
                </div>

                <span className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors group-hover:text-primary">
                  View <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
          {meetings.length === 0 && (
            <div className="py-12 text-center text-muted-foreground border rounded-2xl border-dashed">
              No past meetings found.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
