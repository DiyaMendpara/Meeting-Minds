import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Archive, ChevronDown, ChevronUp } from "lucide-react"
import { adminService } from "@/api/services/admin.service"
import { taskService } from "@/api/services/task.service"
import type { Task } from "@/api/services/task.service"
import StatusBadge from "@/components/common/StatusBadge"
import { motion } from "framer-motion"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function Tasks() {
  const [search, setSearch] = useState("")
  const [showArchived, setShowArchived] = useState(false)
  const [statusFilter, setStatusFilter] = useState("all")
  const [modeFilter, setModeFilter] = useState("all")
  const [rows, setRows] = useState<(Task & { assigneeName: string })[]>([])

  const fetchTasks = () => {
    Promise.all([
      adminService.getEmployees().catch(() => []),
      taskService.getAll().catch(() => []),
    ]).then(([employees, tasks]) => {
      setRows(
        tasks.map((task) => {
          const assignees = task.assignees?.length ? task.assignees : [task.assignedTo]
          const assigneeName = assignees
            .map((email) => employees.find((employee) => employee.email === email)?.name || email)
            .join(", ")
          return {
            ...task,
            assigneeName,
          }
        }),
      )
    })
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const filtered = rows.filter((task) => {
    if (!showArchived && task.isArchived) return false
    if (statusFilter !== "all" && task.status !== statusFilter) return false
    if (modeFilter !== "all" && (task.assignmentMode || "solo") !== modeFilter) return false

    const q = search.toLowerCase()
    return (
      task.title.toLowerCase().includes(q) ||
      task.assigneeName.toLowerCase().includes(q) ||
      task.status.toLowerCase().includes(q) ||
      task.priority.toLowerCase().includes(q)
    )
  })

  const handleArchive = (id: string) => {
    taskService.archive(id).then(() => {
      fetchTasks()
    })
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-wide uppercase text-primary mb-1">Tasks</h2>
        <p className="text-muted-foreground">Manage solo and collaborative tasks, due dates, and approval outcomes.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Input
          placeholder="Search tasks, assignees, or priority..."
          className="flex-1 rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="mm-select min-w-[170px]">
          <option value="all">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Overdue">Overdue</option>
        </select>
        <select value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} className="mm-select min-w-[170px]">
          <option value="all">All task types</option>
          <option value="solo">Solo</option>
          <option value="collaborative">Collaborative</option>
        </select>
        <Button variant="outline" size="sm" onClick={() => setShowArchived(!showArchived)} className="ml-auto">
          {showArchived ? "Hide Archived" : "Show Archived"}
          {showArchived ? <ChevronUp className="ml-1 size-4" /> : <ChevronDown className="ml-1 size-4" />}
        </Button>
      </div>

      <div className="rounded-2xl border overflow-hidden">
        <Table>
          <TableHeader className="border-b bg-muted/50">
            <TableRow>
              <TableHead className="px-4 py-3 font-medium whitespace-nowrap">Task</TableHead>
              <TableHead className="px-4 py-3 font-medium whitespace-nowrap">Assignees</TableHead>
              <TableHead className="px-4 py-3 font-medium whitespace-nowrap">Type</TableHead>
              <TableHead className="px-4 py-3 font-medium whitespace-nowrap">Status</TableHead>
              <TableHead className="px-4 py-3 font-medium whitespace-nowrap">Priority</TableHead>
              <TableHead className="px-4 py-3 font-medium whitespace-nowrap">Due</TableHead>
              <TableHead className="px-4 py-3 text-right font-medium whitespace-nowrap">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y">
            {filtered.map((task) => (
              <TableRow key={task.id} className="mm-row-hover">
                <TableCell className="px-4 py-3 font-medium">{task.title}</TableCell>
                <TableCell className="px-4 py-3 text-muted-foreground">{task.assigneeName}</TableCell>
                <TableCell className="px-4 py-3">
                  <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {task.assignmentMode === "collaborative" ? "Collaborative" : "Solo"}
                  </span>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <StatusBadge status={task.status} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <StatusBadge status={task.priority} />
                </TableCell>
                <TableCell className="px-4 py-3 text-muted-foreground">{formatDate(task.deadline || task.dueDate || "")}</TableCell>
                <TableCell className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/admin/meetings/${task.meetingId}`}>View</Link>
                    </Button>
                    {task.status === "Completed" && !task.isArchived ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground"
                        onClick={() => handleArchive(task.id)}
                        title="Archive task"
                      >
                        <Archive className="size-4" />
                      </Button>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  )
}
