import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Search, Archive, ChevronDown, ChevronUp, Users, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { taskService } from "@/api/services/task.service"
import type { Task } from "@/api/services/task.service"
import { useAuth } from "@/hooks/useAuth"
import StatusBadge from "@/components/common/StatusBadge"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

function getTaskId(task: Task) {
  return task._id || task.id
}

function getTaskDeadline(task: Task) {
  return task.deadline || task.dueDate
}

function getDisplayStatus(task: Task) {
  if (task.status === "Completed") return "Completed"
  if (task.status === "Overdue") return "Overdue"
  const deadline = getTaskDeadline(task)
  if (deadline && new Date(deadline) < new Date()) return "Overdue"
  return "Pending"
}


function TaskList({ tasks, onArchive }: { tasks: Task[]; onArchive: (event: React.MouseEvent, id: string) => void }) {
  return (
    <div className="space-y-4">
      {tasks.map((task) => {
        const status = getDisplayStatus(task)
        const deadline = getTaskDeadline(task)

        return (
          <Link key={getTaskId(task)} to={`/employee/tasks/${getTaskId(task)}`} className="block group">
            <div className="mm-row-hover flex items-center justify-between rounded-2xl border p-5 bg-card/30 transition-all hover:shadow-md">
              <div className="space-y-2">
                <p className="font-bold text-base leading-tight group-hover:text-primary transition-colors">{task.title}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-70">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="size-3" />
                    {deadline ? new Date(deadline).toLocaleDateString() : "TBD"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <div className={cn("size-1.5 rounded-full", 
                      task.priority === 'High' ? 'bg-red-500' : task.priority === 'Medium' ? 'bg-amber-500' : 'bg-blue-500'
                    )} />
                    {task.priority} Priority
                  </span>
                  {(task.assignees?.length || 1) > 1 && (
                    <span className="flex items-center gap-1.5 text-primary">
                      <Users className="size-3" />
                      Collaborative
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={status} />
                {!task.isArchived && status === "Completed" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 rounded-xl text-muted-foreground opacity-0 group-hover:opacity-100 transition-all"
                    onClick={(e) => onArchive(e, getTaskId(task))}
                    title="Archive"
                  >
                    <Archive className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default function MyTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [search, setSearch] = useState("")
  const [showArchived, setShowArchived] = useState(false)
  const [statusFilter, setStatusFilter] = useState("all")

  const fetchTasks = () => {
    if (!user?.email) return
    taskService.getAll(user.email).then(setTasks)
  }

  useEffect(() => {
    fetchTasks()
  }, [user?.email])

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (!showArchived && task.isArchived) return false
        const status = getDisplayStatus(task)
        if (statusFilter !== "all" && status !== statusFilter) return false
        const query = search.toLowerCase()
        return task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query)
      }),
    [search, showArchived, statusFilter, tasks],
  )

  const collaborativeTasks = filteredTasks.filter((task) => (task.assignees?.length || 1) > 1)
  const personalTasks = filteredTasks.filter((task) => (task.assignees?.length || 1) <= 1)

  const handleArchive = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    taskService.archive(id).then(fetchTasks)
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-wide uppercase text-primary mb-1">My tasks</h2>
        <p className="text-muted-foreground">Your solo work appears separately from collaborative tasks that include you.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search tasks..." className="pl-11 rounded-xl h-11" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="mm-select h-11 min-w-[180px]">
          <option value="all">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Overdue">Overdue</option>
        </select>
        <Button variant="outline" size="sm" onClick={() => setShowArchived(!showArchived)} className="h-11 rounded-xl px-4 border-2">
          {showArchived ? "Hide Archived" : "Show Archived"}
          {showArchived ? <ChevronUp className="ml-2 size-4" /> : <ChevronDown className="ml-2 size-4" />}
        </Button>
      </div>

      <div className="space-y-12">
        <div className="rounded-2xl border overflow-hidden shadow-sm">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Personal Tasks</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Assignments where you are the sole contributor.</p>
          </div>
          <div className="p-6">
            {personalTasks.length ? (
              <TaskList tasks={personalTasks} onArchive={handleArchive} />
            ) : (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <div className="size-16 rounded-full bg-muted/50 flex items-center justify-center">
                  <Search className="size-8 text-muted-foreground opacity-30" />
                </div>
                <p className="text-sm font-medium text-muted-foreground italic">No solo tasks match the current filters.</p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border overflow-hidden shadow-sm">
          <div className="bg-muted/50 border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Users className="size-5 text-primary" />
                Collaborative Tasks
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Shared goals requiring team effort.</p>
            </div>
          </div>
          <div className="p-6">
            {collaborativeTasks.length ? (
              <TaskList tasks={collaborativeTasks} onArchive={handleArchive} />
            ) : (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <div className="size-16 rounded-full bg-muted/50 flex items-center justify-center">
                  <Users className="size-8 text-muted-foreground opacity-30" />
                </div>
                <p className="text-sm font-medium text-muted-foreground italic">No collaborative tasks match the current filters.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
