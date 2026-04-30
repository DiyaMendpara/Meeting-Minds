import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import { useParams, useNavigate, Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Calendar, Flag, CheckCircle2, Loader2, Plus, Trash2, CheckSquare, Square, Users } from "lucide-react"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { taskService, type Task } from "@/api/services/task.service"
import { meetingService, type Meeting } from "@/api/services/meeting.service"

function formatDate(value: string) {
  if (!value) return ""
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getTaskDeadline(task: Task): string {
  return task.deadline || task.dueDate || ""
}

function normalizeStatus(task: Task): Task["status"] {
  if (task.status === "Completed") return "Completed"
  if (task.status === "Pending" || task.status === "Overdue") {
    if (task.status === "Pending") {
      const deadline = getTaskDeadline(task)
      if (deadline && new Date(deadline) < new Date()) return "Overdue"
    }
    return task.status
  }
  return "Pending"
}

function calculateDuration(start: string, end: string) {
  const startDate = new Date(start)
  const endDate = new Date(end)
  const diffMs = endDate.getTime() - startDate.getTime()
  if (Number.isNaN(diffMs) || diffMs <= 0) return 0
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
}

function stripTaskData(task: Partial<Task>, canEditContent: boolean = false): Partial<Task> {
  const data: Partial<Task> = {
    status: task.status,
    priority: task.priority,
    deadline: task.deadline || undefined,
    subtasks: task.subtasks,
    meetingId: task.meetingId || undefined,
    assignedTo: task.assignedTo,
    assignees: task.assignees,
  }

  if (canEditContent) {
    data.title = task.title
    data.description = task.description
  }

  return data
}

export default function TaskDetails() {
  const { id: taskId } = useParams()
  const [task, setTask] = useState<Task | null>(null)
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!taskId) return
    
    taskService.getById(taskId).then((foundTask) => {
      if (foundTask) {
        const normalizedTask: Task = {
          ...foundTask,
          id: foundTask.id || foundTask._id || taskId, // Ensure ID is present
          status: normalizeStatus(foundTask),
          deadline: getTaskDeadline(foundTask),
          dueDate: getTaskDeadline(foundTask),
        }
        setTask(normalizedTask)
        
        if (foundTask.meetingId) {
          meetingService.getById(foundTask.meetingId).then(setMeeting).catch(() => null)
        }
      }
    }).catch(err => {
      console.error("Failed to load task:", err)
      toast.error("Failed to load task details")
    })
  }, [taskId])

  const handleUpdate = () => {
    if (!task) return

    const now = new Date().toISOString()
    const deadline = getTaskDeadline(task)
    
    // Respect the current status (especially if manually set to Completed)
    let status = task.status
    
    // Auto-overdue check only if it's currently Pending
    if (status === "Pending" && deadline && new Date(deadline) < new Date(now)) {
      status = "Overdue"
    }

    const canEditContent = task.createdByRole === "Employee"
    const completionBase = task.assignedDate || task.createdAt || now
    const updatedTask: Partial<Task> = stripTaskData({
      ...task,
      status,
      deadline,
      dueDate: deadline,
      completedDate: status === "Completed" ? task.completedDate || now : undefined,
      duration: status === "Completed" ? calculateDuration(completionBase, task.completedDate || now) : undefined,
    }, canEditContent)

    taskService.update(task.id, updatedTask)
      .then(() => {
        toast.success("Task updated successfully!")
        navigate("/employee/tasks")
      })
      .catch(err => {
        console.error("Update failed:", err)
        toast.error(err.response?.data?.message || "Failed to update task. Please try again.")
      })
  }

  const handleAddSubtask = (title: string) => {
    if (!task || !title) return
    const canEditContent = task.createdByRole === "Employee"
    const newSubtask = { id: Math.random().toString(36).substr(2, 9), title, completed: false }
    const updated = { ...task, subtasks: [...(task.subtasks || []), newSubtask] }
    setTask(updated)
    taskService.update(task.id, stripTaskData(updated, canEditContent)).catch(() => {
      toast.error("Failed to save subtask")
    })
  }

  const toggleSubtask = (id: string) => {
    if (!task) return
    const canEditContent = task.createdByRole === "Employee"
    const updated = {
      ...task,
      subtasks: (task.subtasks || []).map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)),
    }
    setTask(updated)
    taskService.update(task.id, stripTaskData(updated, canEditContent)).catch(() => {
      toast.error("Failed to update subtask")
    })
  }

  const deleteSubtask = (id: string) => {
    if (!task) return
    const canEditContent = task.createdByRole === "Employee"
    const updated = {
      ...task,
      subtasks: (task.subtasks || []).filter((s) => s.id !== id),
    }
    setTask(updated)
    taskService.update(task.id, stripTaskData(updated, canEditContent)).catch(() => {
      toast.error("Failed to delete subtask")
    })
  }

  if (!task) {
    return <div className="p-8 text-center text-muted-foreground"><Loader2 className="mx-auto h-8 w-8 animate-spin" /></div>
  }

  const deadline = getTaskDeadline(task)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/employee/tasks"><ArrowLeft className="size-4" /></Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Task details</h2>
          <p className="text-muted-foreground">Update progress and view context.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr,350px]">
        <div className="space-y-6">
          <div className="rounded-2xl border overflow-hidden">
            <div className="bg-muted/50 border-b px-6 py-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <CheckCircle2 className="size-5 text-primary" />
                Task Configuration
              </h3>
            </div>
            <div className="p-6 space-y-6">
              {task.createdByRole === "Employee" ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Title</Label>
                    <Input
                      id="title"
                      className="rounded-xl border-2 focus-visible:ring-primary/20"
                      value={task.title}
                      onChange={(e) => setTask({ ...task, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="desc" className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Description</Label>
                    <Textarea
                      id="desc"
                      rows={4}
                      className="rounded-xl border-2 focus-visible:ring-primary/20"
                      value={task.description}
                      onChange={(e) => setTask({ ...task, description: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold">{task.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{task.description}</p>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 text-xs font-bold uppercase tracking-tight">
                    <Flag className="size-3" /> Admin Assigned - Read Only
                  </div>
                </div>
              )}

              <div className="grid gap-6 sm:grid-cols-2 pt-4 border-t">
                <div className="space-y-2">
                  <Label className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Status</Label>
                  <select
                    value={task.status}
                    onChange={(e) => setTask({ ...task, status: e.target.value as Task["status"] })}
                    className="mm-select w-full"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Priority</Label>
                  <select
                    value={task.priority}
                    onChange={(e) => setTask({ ...task, priority: e.target.value as Task["priority"] })}
                    className="mm-select w-full"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="bg-muted/30 border-t px-6 py-4 flex justify-end">
              <Button onClick={handleUpdate} className="rounded-xl px-8 shadow-lg shadow-primary/20">Save changes</Button>
            </div>
          </div>

          <div className="rounded-2xl border overflow-hidden">
            <div className="bg-muted/50 border-b px-6 py-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Plus className="size-5 text-primary" />
                Subtasks
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Break down this task into smaller steps.</p>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex gap-2">
                <Input
                  id="new-subtask"
                  className="rounded-xl"
                  placeholder="Add a new subtask..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleAddSubtask(e.currentTarget.value)
                      e.currentTarget.value = ""
                    }
                  }}
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 rounded-xl"
                  onClick={() => {
                    const el = document.getElementById("new-subtask") as HTMLInputElement
                    handleAddSubtask(el.value)
                    el.value = ""
                  }}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              <div className="space-y-3">
                {(task.subtasks || []).length > 0 ? (
                  (task.subtasks || []).map((s) => (
                    <div key={s.id} className="mm-row-hover flex items-center justify-between rounded-xl border bg-card/50 p-4 transition-all">
                      <div
                        className="flex cursor-pointer items-center gap-3"
                        onClick={() => toggleSubtask(s.id)}
                      >
                        {s.completed ? (
                          <div className="flex items-center justify-center size-5 rounded-md bg-emerald-500 text-white">
                            <CheckSquare className="size-3.5" />
                          </div>
                        ) : (
                          <div className="size-5 rounded-md border-2 border-muted-foreground/30" />
                        )}
                        <span className={`font-medium ${s.completed ? "text-muted-foreground line-through decoration-2" : ""}`}>
                          {s.title}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground rounded-lg"
                        onClick={() => deleteSubtask(s.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center rounded-2xl border border-dashed">
                    <p className="text-sm italic text-muted-foreground">No subtasks created for this item.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {meeting && (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 overflow-hidden">
              <h4 className="text-sm font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                <Calendar className="size-4" />
                Meeting Context
              </h4>
              <p className="font-semibold text-lg mb-2">{meeting.title}</p>
              <div className="bg-card/50 rounded-xl p-4 border italic text-sm text-muted-foreground leading-relaxed">
                "{(meeting.notes || meeting.meetingText).substring(0, 300)}..."
              </div>
              <Button variant="link" asChild className="mt-2 p-0 h-auto text-primary">
                <Link to={`/employee/meetings/${meeting.id}`}>View full meeting details →</Link>
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border overflow-hidden">
            <div className="bg-muted/50 border-b px-6 py-4">
              <h3 className="text-sm font-bold uppercase tracking-wider">Metadata</h3>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><Calendar className="size-4" /> Due date</span>
                <span className="font-semibold">{deadline ? formatDate(deadline) : "Not set"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><Flag className="size-4" /> Priority</span>
                <span className={`font-bold px-3 py-0.5 rounded-full text-xs uppercase tracking-tighter ${
                  task.priority === "High" ? "bg-red-500/10 text-red-500" : 
                  task.priority === "Medium" ? "bg-amber-500/10 text-amber-600" : 
                  "bg-blue-500/10 text-blue-500"
                }`}>
                  {task.priority}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="size-4" /> Assigned to</span>
                <span className="max-w-[150px] truncate font-medium" title={task.assignedTo}>{task.assignedTo}</span>
              </div>
              {(task.assignees?.length || 1) > 1 ? (
                <div className="space-y-3 pt-4 border-t">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground"><Users className="size-4" /> Collaborators</span>
                  <div className="flex flex-col gap-2">
                    {(task.assignees || [task.assignedTo]).map((assignee) => (
                      <div key={assignee} className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-1.5 text-xs font-medium border">
                        <div className="size-2 rounded-full bg-primary/40" />
                        {assignee}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
