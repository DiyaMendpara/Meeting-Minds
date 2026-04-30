import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { History } from "lucide-react"
import { meetingService } from "@/api/services/meeting.service"
import { taskService } from "@/api/services/task.service"
import { useAuth } from "@/hooks/useAuth"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function EmployeeMeetings() {
  const { user } = useAuth()
  const [meetings, setMeetings] = useState<any[]>([])

  useEffect(() => {
    if (!user) return

    Promise.all([
      meetingService.getAll().catch(() => []),
      taskService.getAll().catch(() => [])
    ]).then(([allMeetings, allTasks]) => {
      const myTaskMeetingIds = new Set(
        allTasks.filter((t) => t.assignedTo === user.email).map((t) => t.meetingId)
      )
      
      const filtered = allMeetings
        .filter((m) => myTaskMeetingIds.has(m.id))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      
      setMeetings(filtered)
    })
  }, [user])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Meetings</h2>
        <p className="text-muted-foreground">View meetings you're part of and related tasks.</p>
      </div>

      <div className="rounded-2xl border overflow-hidden">
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <History className="size-5 text-primary" />
            Meeting history
          </h3>
          <p className="text-sm text-muted-foreground">Click a meeting to see details and your assigned tasks.</p>
        </div>
        <div className="p-6 space-y-4">
          {meetings.length > 0 ? meetings.map((m) => (
            <Link key={m.id} to={`/employee/meetings/${m.id}`} className="block group">
              <div className="mm-row-hover flex items-center justify-between rounded-2xl border bg-card/50 p-5 shadow-sm transition-all group-hover:border-primary/30">
                <div>
                  <p className="font-medium text-lg">{m.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{formatDate(m.date)}</p>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  View details <span>→</span>
                </div>
              </div>
            </Link>
          )) : (
            <div className="py-12 text-center">
              <p className="text-muted-foreground italic font-medium">No meetings found where you have tasks.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
