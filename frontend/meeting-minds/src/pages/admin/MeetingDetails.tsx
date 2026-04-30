import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, FileText } from "lucide-react"
import { meetingService, type Meeting } from "@/api/services/meeting.service"
import { taskService, type Task } from "@/api/services/task.service"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function MeetingDetails() {
  const { user } = useAuth()
  const { id } = useParams()
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!id) return

    Promise.all([
      meetingService.getById(id).catch(() => null),
      taskService.getAll().catch(() => []),
    ]).then(([currentMeeting, allTasks]) => {
      setMeeting(currentMeeting)
      setTasks(allTasks.filter((task) => task.meetingId === id))
      setIsLoading(false)
    })
  }, [id])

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
          <Link to="/admin/meetings/history"><ArrowLeft className="size-4" /></Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Meeting Details</h2>
          <p className="text-muted-foreground">Meeting ID: {id || "-"}. View structured content and associated tasks.</p>
        </div>
      </div>

      <div className="rounded-2xl border overflow-hidden">
        <div className="bg-muted/50 border-b px-6 py-5">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <FileText className="size-5 text-primary" />
            {meeting.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">{formatDate(meeting.date)} • {meeting.structuredData?.totalTasks || 0} tasks identified</p>
        </div>
        
        <div className="p-6 space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border bg-card/50 p-6 shadow-sm">
              <h4 className="mb-4 font-bold text-primary uppercase tracking-tight text-xs">Structured details</h4>
              <div className="space-y-2">
                <p className="text-sm"><span className="text-muted-foreground">Employees:</span> {meeting.structuredData?.employeesInvolved?.join(", ") || "Not specified"}</p>
                <p className="text-sm"><span className="text-muted-foreground">Deadlines:</span> {meeting.structuredData?.deadlines?.map((item) => item.dueDate).filter(Boolean).join(", ") || "Not specified"}</p>
                <p className="text-sm"><span className="text-muted-foreground">Files:</span> {meeting.fileIds.join(", ") || "No files attached"}</p>
              </div>
            </div>
            <div className="rounded-2xl border bg-primary/5 p-6 shadow-sm">
              <h4 className="mb-4 font-bold text-primary uppercase tracking-tight text-xs">AI Insight</h4>
              <p className="text-sm font-medium leading-relaxed">{meeting.aiSummary || "No AI summary stored yet."}</p>
              {meeting.aiRecommendation && (
                <div className="mt-4 pt-4 border-t border-primary/10">
                  <p className="text-sm italic text-muted-foreground">{meeting.aiRecommendation}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-bold text-primary uppercase tracking-tight text-xs">Full Meeting Transcript</h4>
            <div className="rounded-2xl border bg-muted/30 p-6">
              <pre className="overflow-x-auto text-sm text-muted-foreground font-sans whitespace-pre-wrap leading-relaxed">{meeting.meetingText}</pre>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-bold text-primary uppercase tracking-tight text-xs">Associated Tasks</h4>
            {tasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-12 text-center">
                <p className="text-sm text-muted-foreground italic">No tasks attached to this meeting yet.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {tasks.map((task) => (
                  <div key={task.id} className="mm-row-hover flex items-center justify-between gap-4 rounded-2xl border bg-card/50 p-4 shadow-sm">
                    <div className="min-w-0">
                      <p className="font-medium">{task.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Assigned to: {(task.assignees?.length ? task.assignees : [task.assignedTo]).join(", ")}</p>
                    </div>
                    <span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider">{task.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
