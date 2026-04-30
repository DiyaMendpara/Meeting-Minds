import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, FileText } from "lucide-react"
import { meetingService, type Meeting } from "@/api/services/meeting.service"
import { taskService, type Task } from "@/api/services/task.service"
import { useAuth } from "@/hooks/useAuth"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function EmployeeMeetingDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [myTasks, setMyTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!id || !user) return

    Promise.all([
      meetingService.getById(id).catch(() => null),
      taskService.getAll().catch(() => [])
    ]).then(([meetingData, allTasks]) => {
      setMeeting(meetingData)
      setMyTasks(allTasks.filter((t) => t.meetingId === id && t.assignedTo === user.email))
      setIsLoading(false)
    })
  }, [id, user])

  if (isLoading) {
    return <p className="text-muted-foreground">Loading details...</p>
  }

  if (!meeting) {
    return <p className="text-muted-foreground">Meeting not found.</p>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/employee/meetings/history"><ArrowLeft className="size-4" /></Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Meeting details</h2>
          <p className="text-muted-foreground">Meeting ID: {id || "-"}. View meeting content and associated tasks.</p>
        </div>
      </div>

      <div className="rounded-2xl border overflow-hidden">
        <div className="bg-muted/50 border-b px-6 py-5">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <FileText className="size-5 text-primary" />
            {meeting.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">{formatDate(meeting.date)} • {myTasks.length} tasks assigned to you</p>
        </div>
        
        <div className="p-6 space-y-8">
          <div>
            <h4 className="mb-3 font-bold text-primary uppercase tracking-tight text-xs">Meeting Notes</h4>
            <div className="rounded-2xl border bg-muted/30 p-6">
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">{meeting.notes || "No notes available for this meeting."}</p>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-bold text-primary uppercase tracking-tight text-xs">Your Assigned Tasks</h4>
            {myTasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-12 text-center">
                <p className="text-sm text-muted-foreground italic font-medium">No tasks assigned to you from this meeting.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {myTasks.map((t) => (
                  <Link key={t.id} to={`/employee/tasks/${t.id}`} className="block group">
                    <div className="mm-row-hover flex items-center justify-between gap-4 rounded-2xl border bg-card/50 p-4 shadow-sm transition-all group-hover:border-primary/30">
                      <div className="min-w-0">
                        <p className="font-medium">{t.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Due date: {t.dueDate ? formatDate(t.dueDate) : "No deadline"}</p>
                      </div>
                      <span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider">{t.status}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
