import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Link } from "react-router-dom"
import { History, Trash2 } from "lucide-react"
import { meetingService } from "@/api/services/meeting.service"
import { taskService } from "@/api/services/task.service"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "react-hot-toast"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function MeetingHistory() {
  const [meetings, setMeetings] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const fetchMeetings = () => {
    Promise.all([
      meetingService.getAll().catch(() => []),
      taskService.getAll().catch(() => []),
    ]).then(([allMeetings, allTasks]) => {
      const formatted = allMeetings.map((meeting) => ({
        ...meeting,
        taskCount: allTasks.filter((task) => task.meetingId === meeting.id).length,
      })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

      setMeetings(formatted)
    })
  }

  useEffect(() => {
    fetchMeetings()
  }, [])

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (confirm("Are you sure you want to delete this meeting? This will also delete all associated files.")) {
      meetingService.delete(id).then(() => {
        toast.success("Meeting deleted successfully")
        fetchMeetings()
      }).catch(() => {
        toast.error("Failed to delete meeting")
      })
    }
  }

  const filteredMeetings = meetings.filter((meeting) => {
    if (statusFilter !== "all" && meeting.status !== statusFilter) return false
    const query = search.toLowerCase()
    return meeting.title.toLowerCase().includes(query) || meeting.notes.toLowerCase().includes(query)
  })

  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Meeting History</h2>
        <p className="text-muted-foreground">Search meetings, inspect structured storage, and reopen AI-reviewed sessions.</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search meeting title or notes..." className="flex-1 rounded-xl" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="mm-select min-w-[160px]">
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="processed">Processed</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="space-y-5">
        {filteredMeetings.map((meeting) => (
          <div key={meeting.id} className="relative group">
            <Link to={`/admin/meetings/${meeting.id}`} className="block">
              <div className="mm-row-hover flex items-center justify-between rounded-3xl border p-5 shadow-sm">
                <div className="space-y-1">
                  <p className="font-medium">{meeting.title}</p>
                  <p className="text-sm text-muted-foreground">{formatDate(meeting.date)} • {meeting.taskCount} tasks • {meeting.status}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground transition-colors group-hover:text-primary">View</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="mm-icon-btn text-muted-foreground opacity-0 group-hover:opacity-100"
                    onClick={(e) => handleDelete(meeting.id, e)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </Link>
          </div>
        ))}
        {filteredMeetings.length === 0 && (
          <div className="py-12 text-center text-muted-foreground border rounded-2xl border-dashed">
            No meetings found.
          </div>
        )}
      </div>
    </div>
  )
}
