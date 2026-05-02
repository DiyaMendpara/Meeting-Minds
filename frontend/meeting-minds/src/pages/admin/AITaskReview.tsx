import { useEffect, useMemo, useState, type ChangeEvent } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CheckCircle2, Plus, Sparkles, UserPlus2, X, AlertCircle, FileText, ChevronDown, ChevronUp, Loader2 } from "lucide-react"
import { adminService, type Employee } from "@/api/services/admin.service"
import { meetingService } from "@/api/services/meeting.service"
import { taskService } from "@/api/services/task.service"
import PresenceBadge from "@/components/common/PresenceBadge"
import { motion } from "framer-motion"

const defaultDeadline = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

type ReviewTask = {
  id: string
  title: string
  description: string
  priority: "Low" | "Medium" | "High"
  assignees: string[]
  deadline: string
}

const blankTask = (): ReviewTask => ({
  id: Date.now().toString(36) + "-" + Math.random().toString(36).substring(2, 11),
  title: "",
  description: "",
  priority: "Medium",
  assignees: [],
  deadline: defaultDeadline(),
})

export default function AITaskReview() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user: _user } = useAuth()
  console.log("Reviewing as", _user?.name);


  const [tasks, setTasks] = useState<ReviewTask[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [resolvedMeetingId, setResolvedMeetingId] = useState<string | null>(null)
  const [meetingTitle, setMeetingTitle] = useState("Meeting")
  const [summary, setSummary] = useState("")
  const [recommendation, setRecommendation] = useState("")
  const [warnings, setWarnings] = useState<string[]>([])
  const [generatedAt, setGeneratedAt] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [collaboratorSelections, setCollaboratorSelections] = useState<Record<string, string>>({})
  const [meetingNotes, setMeetingNotes] = useState("")
  const [meetingFileIds, setMeetingFileIds] = useState<string[]>([])
  const [meetingFileNames, setMeetingFileNames] = useState<string[]>([])
  const [showSourceContent, setShowSourceContent] = useState(false)

  const runExtraction = (id: string) => {
    setIsLoading(true)
    setError("")
    
    Promise.all([
      adminService.getEmployees().catch(() => []),
      meetingService.getById(id).catch(() => null),
      meetingService.extractTasks(id).catch((err) => {
        console.error("Extraction error:", err)
        return null
      }),
    ]).then(([availableEmployees, targetMeeting, review]) => {
      const sortedEmployees = availableEmployees.sort((a, b) => {
        if ((a.presenceStatus || "offline") === (b.presenceStatus || "offline")) return (b.score || 0) - (a.score || 0) || a.name.localeCompare(b.name)
        return (a.presenceStatus || "offline") === "online" ? -1 : 1
      })
      setEmployees(sortedEmployees)

      if (targetMeeting) {
        setResolvedMeetingId(targetMeeting.id)
        setMeetingTitle(targetMeeting.title || targetMeeting.structuredData?.meetingTitle || "Meeting")
        setMeetingNotes(targetMeeting.notes || targetMeeting.structuredData?.rawInput || "")
        setMeetingFileIds(targetMeeting.fileIds || [])
        setMeetingFileNames(targetMeeting.structuredData?.sourceFiles || [])
      }

      if (review) {
        setSummary(review.summary)
        setRecommendation(review.recommendation)
        setWarnings(review.detectionWarnings || [])
        setGeneratedAt(new Date().toISOString())
        setTasks(
          review.tasks && review.tasks.length
            ? review.tasks.map((task, idx) => ({
                id: `draft-${idx}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`,
                title: task.title || "",
                description: task.description || "",
                priority: task.priority || "Medium",
                assignees: task.assignedTo ? [task.assignedTo.toLowerCase()] : [],
                deadline: task.deadline || defaultDeadline(),
              }))
            : [blankTask()],
        )
      } else {
        setSummary("AI analysis failed to generate a summary.")
        setRecommendation("Please try retrying the analysis or add tasks manually.")
        setWarnings(["The AI service encountered an issue. You can still create tasks manually below."])
        setTasks([blankTask()])
        setError("AI Extraction failed. You can retry or add tasks manually.")
      }
      setIsLoading(false)
    })
  }

  useEffect(() => {
    const meetingIdFromQuery = searchParams.get("meetingId")
    if (meetingIdFromQuery) {
      runExtraction(meetingIdFromQuery)
    } else {
      setIsLoading(false)
    }
  }, [searchParams])

  const hasReviewData = useMemo(() => resolvedMeetingId !== null, [resolvedMeetingId])

  const handleTaskChange = <K extends keyof ReviewTask>(taskId: string, field: K, value: ReviewTask[K]) => {
    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, [field]: value } : task)))
  }

  const handlePrimaryAssigneeChange = (taskId: string, email: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, assignees: [email, ...task.assignees.filter((value) => value !== email)] }
          : task,
      ),
    )
  }

  const addCollaborator = (taskId: string) => {
    const selected = collaboratorSelections[taskId]
    if (!selected) return
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId && !task.assignees.includes(selected)
          ? { ...task, assignees: [...task.assignees, selected] }
          : task,
      ),
    )
    setCollaboratorSelections((prev) => ({ ...prev, [taskId]: "" }))
  }

  const removeCollaborator = (taskId: string, email: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, assignees: task.assignees.filter((value) => value !== email) } : task,
      ),
    )
  }

  const handleApproveAll = async () => {
    setError("")
    const remainingTasks = tasks.filter((task) => task.title.trim() && task.description.trim())
    if (!resolvedMeetingId || remainingTasks.length === 0) {
      setError("Please keep at least one complete task draft before approving.")
      return
    }

    const invalidTask = remainingTasks.find((task) => !task.assignees.length || !task.deadline || !task.priority)
    if (invalidTask) {
      setError("Each task must have a title, description, priority, deadline, and at least one assignee.")
      return
    }

    try {
      const finalTasks = remainingTasks.map((taskDraft) => {
        const assignmentMode: "solo" | "collaborative" = taskDraft.assignees.length > 1 ? "collaborative" : "solo"
        return {
          meetingId: resolvedMeetingId,
          title: taskDraft.title.trim(),
          description: taskDraft.description.trim(),
          assignedTo: taskDraft.assignees[0],
          assignees: taskDraft.assignees,
          assignmentMode,
          priority: taskDraft.priority,
          deadline: new Date(taskDraft.deadline).toISOString(),
          status: "Pending" as const,
        }
      })

      await taskService.bulkCreate(finalTasks)
      navigate("/admin/tasks")
    } catch (apiError: any) {
      setError(apiError.response?.data?.message || "Failed to approve tasks. Please try again.")
    }
  }

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading AI review results...</div>
  }

  if (!hasReviewData) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <h2 className="text-3xl font-bold tracking-wide uppercase text-primary mb-1">AI Task Review</h2>
          <p className="text-muted-foreground">Review, assign, and approve AI-extracted tasks.</p>
        </div>
        <div className="rounded-2xl border overflow-hidden shadow-sm">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">No Pending Review</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Please create or select a meeting first to begin task extraction.</p>
          </div>
          <div className="p-12 text-center flex flex-col items-center gap-4">
            <div className="size-16 rounded-full bg-muted/50 flex items-center justify-center mb-2">
              <Plus className="size-8 text-muted-foreground opacity-40" />
            </div>
            <p className="text-sm text-muted-foreground max-w-sm">Review, assign, and approve AI-extracted tasks here after your meeting processing is complete.</p>
            <Button onClick={() => navigate("/admin/meetings/create")} className="rounded-xl px-8 shadow-lg shadow-primary/20 mt-2">
              Create meeting
            </Button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-wide uppercase text-primary mb-1">AI Task Review</h2>
        <p className="text-muted-foreground">
          Meeting: <span className="font-bold text-foreground">{meetingTitle}</span>. Review AI output, assign leads, and add collaborators.
        </p>
      </div>

      <div className="rounded-2xl border overflow-hidden border-emerald-400/30 bg-emerald-500/5 shadow-sm">
        <div className="bg-emerald-500/10 border-b border-emerald-400/30 px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
              <Sparkles className="size-5" />
              AI Generated Review
            </h3>
            <p className="text-xs text-emerald-700/70 dark:text-emerald-300/70">{generatedAt ? new Date(generatedAt).toLocaleString() : "Generated just now"}</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-xl border-emerald-400/50 text-emerald-700 hover:bg-emerald-500/20 hover:text-emerald-800"
            onClick={() => resolvedMeetingId && runExtraction(resolvedMeetingId)}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="size-3 mr-2 animate-spin" /> : <Sparkles className="size-3 mr-2" />}
            Retry AI Analysis
          </Button>
        </div>
        <div className="p-5 space-y-4 text-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Context Summary</span>
              <div className="text-emerald-900/80 dark:text-emerald-100/80 leading-relaxed space-y-1">
                {summary.split(/(?<=\.)\s+/).filter(Boolean).map((sentence, i) => (
                  <p key={i}>{sentence.trim()}</p>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Primary Recommendation</span>
              <p className="text-emerald-900/80 dark:text-emerald-100/80 leading-relaxed font-medium">{recommendation}</p>
            </div>
          </div>
          {warnings.length ? (
            <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-amber-800 dark:text-amber-200">
              <h4 className="text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <AlertCircle className="size-3" /> Detection Warnings
              </h4>
              <ul className="list-disc list-inside space-y-1 text-xs opacity-90">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      {/* Source Content - Collapsible */}
      {(meetingNotes || meetingFileIds.length > 0) ? (
        <div className="rounded-2xl border overflow-hidden shadow-sm">
          <button
            type="button"
            className="w-full bg-muted/50 border-b px-6 py-3 flex items-center justify-between gap-4 hover:bg-muted/70 transition-colors text-left"
            onClick={() => setShowSourceContent((v) => !v)}
          >
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-primary" />
              <h3 className="text-sm font-bold">Source Content</h3>
              <span className="text-[10px] text-muted-foreground">Meeting notes & uploaded files</span>
            </div>
            {showSourceContent ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
          </button>
          {showSourceContent ? (
            <div className="p-5 space-y-4">
              {meetingNotes ? (
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Meeting Notes</span>
                  <div className="rounded-xl border bg-muted/20 p-4 text-sm leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                    {meetingNotes}
                  </div>
                </div>
              ) : null}
              {meetingFileIds.length > 0 ? (
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Uploaded Files</span>
                  <div className="flex flex-wrap gap-2">
                    {meetingFileIds.map((fileId, i) => (
                      <a
                        key={fileId}
                        href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/meetings/files/${fileId}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs font-medium hover:bg-[#1e3a5f] hover:text-white transition-all shadow-sm"
                      >
                        <FileText className="size-3.5" />
                        {meetingFileNames[i] || `File ${i + 1}`}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="rounded-2xl border overflow-hidden shadow-sm">
        <div className="bg-muted/50 border-b px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Drafted Action Items</h3>
            <p className="text-xs text-muted-foreground">Refine AI tasks or add manual entries before final assignment.</p>
          </div>
          <Button variant="outline" className="rounded-xl border-2 hover:bg-[#1e3a5f] hover:text-white transition-all" onClick={() => setTasks((prev) => [...prev, blankTask()])}>
            <Plus className="size-4 mr-2" />
            Add manual task
          </Button>
        </div>

        <div className="p-4 space-y-5">
          {tasks.map((task, idx) => (
            <div key={task.id} className="relative group rounded-2xl border-2 border-muted/50 bg-card/30 p-4 transition-all hover:border-primary/20 hover:bg-card/50">
              <div className="absolute -left-3 top-4 flex size-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-lg">
                {idx + 1}
              </div>
              
              <div className="grid gap-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Task title</label>
                    <Input 
                      value={task.title} 
                      onChange={(e) => handleTaskChange(task.id, "title", e.target.value)} 
                      className="rounded-xl border-2 focus-visible:ring-primary/20 font-medium" 
                      placeholder="What needs to be done?"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Task description</label>
                    <textarea
                      value={task.description}
                      onChange={(e) => handleTaskChange(task.id, "description", e.target.value)}
                      rows={2}
                      className="min-h-[60px] w-full rounded-xl border-2 border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="Provide specific details and context..."
                    />
                  </div>
                </div>

                <div className="grid gap-3 lg:grid-cols-[130px,1fr,auto] items-end">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Priority</label>
                    <select
                      value={task.priority}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) => handleTaskChange(task.id, "priority", e.target.value as ReviewTask["priority"])}
                      className="mm-select w-full"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Lead Owner</label>
                    <select
                      value={task.assignees[0] || ""}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) => handlePrimaryAssigneeChange(task.id, e.target.value)}
                      className="mm-select w-full"
                    >
                      <option value="" disabled>Select primary assignee</option>
                      {employees.map((emp) => (
                        <option key={emp.email} value={emp.email}>
                          {emp.name} ({emp.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end gap-3">
                    <div className="space-y-1 flex-1 lg:w-[160px]">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Deadline</label>
                      <Input type="date" value={task.deadline} onChange={(e) => handleTaskChange(task.id, "deadline", e.target.value)} className="rounded-xl border-2 w-full" />
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0"
                      onClick={() => setTasks((prev) => prev.filter((item) => item.id !== task.id))}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div className="rounded-xl bg-muted/40 p-3 space-y-3">
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="flex-1 min-w-[200px] space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Additional Collaborators</label>
                      <select
                        value={collaboratorSelections[task.id] || ""}
                        onChange={(e) => setCollaboratorSelections((prev) => ({ ...prev, [task.id]: e.target.value }))}
                        className="mm-select w-full bg-background"
                      >
                        <option value="">Select teammate...</option>
                        {employees
                          .filter((emp) => !task.assignees.includes(emp.email))
                          .map((emp) => (
                            <option key={emp.email} value={emp.email}>
                              {emp.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <Button variant="secondary" className="rounded-xl shadow-sm hover:bg-[#1e3a5f] hover:text-white transition-all" onClick={() => addCollaborator(task.id)}>
                      <UserPlus2 className="size-4 mr-2" />
                      Add to task
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {task.assignees.length ? (
                      task.assignees.map((email, index) => {
                        const employee = employees.find((emp) => emp.email === email)
                        return (
                          <div key={email} className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-[11px] font-medium shadow-sm border transition-all hover:shadow-md">
                            <PresenceBadge status={employee?.presenceStatus} showLabel={false} />
                            <span>{employee?.name || email}</span>
                            {index === 0 ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary uppercase">Lead</span> : null}
                            <button type="button" onClick={() => removeCollaborator(task.id, email)} className="text-muted-foreground hover:text-white hover:bg-[#1e3a5f] rounded-full p-0.5 transition-colors">
                              <X className="size-3" />
                            </button>
                          </div>
                        )
                      })
                    ) : (
                      <p className="text-[11px] italic text-muted-foreground">No assignees yet. Each task needs at least one owner.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {error ? (
            <div className="rounded-xl bg-destructive/10 p-4 border border-destructive/20 text-destructive text-sm font-medium flex items-center gap-2">
              <AlertCircle className="size-4" /> {error}
            </div>
          ) : null}
        </div>

        <div className="bg-muted/50 border-t px-6 py-5 flex flex-wrap gap-3 items-center justify-end">
          <Button variant="ghost" className="rounded-xl px-6 hover:bg-[#1e3a5f] hover:text-white transition-all" onClick={() => navigate("/admin/meetings/history")}>Cancel</Button>
          <Button 
            className="rounded-xl px-8 shadow-lg shadow-primary/20" 
            onClick={handleApproveAll}
          >
            <CheckCircle2 className="size-4 mr-2" />
            Accept & Sync Tasks
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
