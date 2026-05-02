import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
// Card imports removed - using custom border-based layout
import { ClipboardList, Calendar, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { taskService } from "@/api/services/task.service"
import { meetingService } from "@/api/services/meeting.service"
import { userService } from "@/api/services/user.service"
import type { Task } from "@/api/services/task.service"
import { useAuth } from "@/hooks/useAuth"
import PresenceBadge from "@/components/common/PresenceBadge"
import { AreaTrendChart, DonutChart } from "@/components/common/SimpleCharts"
import { motion } from "framer-motion"

function getTaskDeadline(task: Task) {
  return task.deadline
}

function isCompleted(task: Task) {
  return task.status === "Completed"
}

function isOverdue(task: Task) {
  if (task.status === "Overdue") return true
  if (isCompleted(task)) return false

  const deadline = getTaskDeadline(task)
  return deadline ? new Date(deadline) < new Date() : false
}

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState([
    { label: "My tasks", value: "0", icon: ClipboardList, color: "text-purple-700", bg: "from-purple-500/15 to-purple-500/5", iconBg: "bg-purple-500/15", ring: "ring-purple-500/20" },
    { label: "Completed", value: "0", icon: CheckCircle, color: "text-emerald-500", bg: "from-emerald-500/15 to-emerald-500/5", iconBg: "bg-emerald-500/15", ring: "ring-emerald-500/20" },
    { label: "Overdue", value: "0", icon: AlertCircle, color: "text-rose-500", bg: "from-rose-500/15 to-rose-500/5", iconBg: "bg-rose-500/15", ring: "ring-rose-500/20" },
    { label: "Score", value: "0", icon: Calendar, color: "text-blue-500", bg: "from-blue-500/15 to-blue-500/5", iconBg: "bg-blue-500/15", ring: "ring-blue-500/20" },
  ])
  const [recentTasks, setRecentTasks] = useState<any[]>([])
  const [activeEmployees, setActiveEmployees] = useState<any[]>([])
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [trend, setTrend] = useState([
    { label: "W1", value: 0 },
    { label: "W2", value: 0 },
    { label: "W3", value: 0 },
    { label: "W4", value: 0 },
  ])
  const [mix, setMix] = useState([
    { label: "Solo", value: 0, color: "var(--chart-1)" },
    { label: "Collaborative", value: 0, color: "var(--chart-2)" },
    { label: "Overdue", value: 0, color: "var(--chart-5)" },
  ])

  useEffect(() => {
    if (!user) return

    Promise.all([
      taskService.getAll(user.email).catch(() => []),
      meetingService.getAll().catch(() => []),
      userService.getTeammates().catch(() => []),
    ]).then(([myTasks, meetings, employees]) => {
      const completedCount = myTasks.filter(isCompleted).length
      const overdueCount = myTasks.filter(isOverdue).length

      setStats([
        { label: "My tasks", value: myTasks.length.toString(), icon: ClipboardList, color: "text-purple-700", bg: "from-purple-500/15 to-purple-500/5", iconBg: "bg-purple-500/15", ring: "ring-purple-500/20" },
        { label: "Completed", value: completedCount.toString(), icon: CheckCircle, color: "text-emerald-500", bg: "from-emerald-500/15 to-emerald-500/5", iconBg: "bg-emerald-500/15", ring: "ring-emerald-500/20" },
        { label: "Overdue", value: overdueCount.toString(), icon: AlertCircle, color: "text-rose-500", bg: "from-rose-500/15 to-rose-500/5", iconBg: "bg-rose-500/15", ring: "ring-rose-500/20" },
        { label: "Score", value: String(user.score || 0), icon: Calendar, color: "text-blue-500", bg: "from-blue-500/15 to-blue-500/5", iconBg: "bg-blue-500/15", ring: "ring-blue-500/20" },
      ])

      setRecentTasks(myTasks.slice(0, 4).map((task) => ({
        title: task.title,
        status: isOverdue(task) ? "Overdue" : isCompleted(task) ? "Completed" : "Pending",
        dueDate: getTaskDeadline(task),
      })))

      setActiveEmployees(employees.filter((employee) => employee.presenceStatus === "online" && employee.email !== user.email).slice(0, 5))
      
      const topEmployees = [...employees].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 5)
      setLeaderboard(topEmployees)

      const buckets = [0, 0, 0, 0]
      myTasks.filter(isCompleted).forEach((task) => {
        const ageDays = Math.floor((Date.now() - new Date(task.completedDate || task.createdAt).getTime()) / (1000 * 60 * 60 * 24))
        const bucket = Math.min(3, Math.max(0, 3 - Math.floor(ageDays / 7)))
        buckets[bucket] += 1
      })

      setTrend([
        { label: "W1", value: buckets[0] },
        { label: "W2", value: buckets[1] },
        { label: "W3", value: buckets[2] },
        { label: "W4", value: buckets[3] },
      ])

      setMix([
        { label: "Solo", value: myTasks.filter((task) => (task.assignees?.length || 1) <= 1).length, color: "var(--chart-1)" },
        { label: "Collaborative", value: myTasks.filter((task) => (task.assignees?.length || 1) > 1).length, color: "var(--chart-2)" },
        { label: "Meetings", value: meetings.length, color: "var(--chart-4)" },
      ])
    })
  }, [user])

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase mb-1">
          Dashboard
        </h2>
        <p className="text-muted-foreground">Track your score, active teammates, and the split between solo and collaborative work.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color, bg, iconBg, ring }) => (
          <div key={label} className={`overflow-hidden rounded-2xl border bg-gradient-to-br ${bg} ${ring} p-6 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02]`}>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-[10px] font-bold uppercase tracking-widest ${color} opacity-70`}>{label}</span>
              <div className={`flex items-center justify-center size-10 rounded-xl ${iconBg} shadow-sm`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
            </div>
            <div className={`text-4xl font-bold ${color} tracking-tight`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <div className="rounded-2xl border overflow-hidden shadow-sm bg-card/30">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Personal Performance</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Your task completion pace over the last 4 weeks.</p>
          </div>
          <div className="p-6">
            <AreaTrendChart points={trend} />
          </div>
        </div>

        <div className="rounded-2xl border overflow-hidden shadow-sm bg-card/30">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Work Distribution</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Solo vs Collaborative workload split.</p>
          </div>
          <div className="p-6">
            <DonutChart points={mix} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border overflow-hidden shadow-sm">
          <div className="bg-muted/50 border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Recent Assignments</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Your most recent task updates.</p>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl border-2" asChild>
              <Link to="/employee/tasks">View all tasks</Link>
            </Button>
          </div>
          <div className="p-6 space-y-3">
            {recentTasks.length > 0 ? recentTasks.map((task, index) => (
              <div key={`${task.title}-${index}`} className="mm-row-hover flex items-center justify-between rounded-xl border bg-card/50 px-4 py-3 transition-all hover:shadow-sm">
                <span className="text-sm font-medium">{task.title}</span>
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase border ${
                  task.status === "Completed" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                  task.status === "Overdue" ? "bg-rose-500/10 text-rose-600 border-rose-500/20" :
                  "bg-amber-500/10 text-amber-600 border-amber-500/20"
                }`}>{task.status}</span>
              </div>
            )) : (
              <div className="py-12 text-center text-sm italic text-muted-foreground border-2 border-dashed rounded-xl">
                No tasks currently assigned to you.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border overflow-hidden shadow-sm">
          <div className="bg-muted/50 border-b px-6 py-4 flex items-center justify-between">
             <div>
              <h3 className="text-lg font-bold">Top Contributors</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Ranked by completion efficiency scores.</p>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl border-2" asChild>
              <Link to="/employee/analytics">My Stats</Link>
            </Button>
          </div>
          <div className="p-0">
             <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[10px] uppercase tracking-widest bg-muted/30 text-muted-foreground border-b">
                  <tr>
                    <th className="px-6 py-4 font-bold w-20 text-center">Rank</th>
                    <th className="px-6 py-4 font-bold">Employee</th>
                    <th className="px-6 py-4 font-bold text-center w-24">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {leaderboard.map((employee, index) => (
                    <tr key={employee.id} className={`mm-row-hover group transition-colors ${employee.email === user?.email ? "bg-primary/5" : ""}`}>
                      <td className="px-6 py-4 text-center">
                        <span className={`flex size-7 mx-auto items-center justify-center rounded-full text-[10px] font-bold ${
                          index === 0 ? "bg-yellow-100 text-yellow-700 border border-yellow-200 shadow-sm" : 
                          "bg-primary/10 text-primary border border-primary/20"
                        }`}>{index + 1}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold flex items-center gap-2">
                          {employee.name}
                          {employee.email === user?.email && <span className="text-[9px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full uppercase">You</span>}
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate max-w-[150px]">{employee.email}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold">{employee.score || 0}</span>
                      </td>
                    </tr>
                  ))}
                  {leaderboard.length === 0 && (
                     <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-muted-foreground italic">No performance data yet.</td>
                     </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      
      <div className="rounded-2xl border overflow-hidden shadow-sm">
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-bold">Teammates</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Employees currently active in the workspace.</p>
        </div>
        <div className="p-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeEmployees.length > 0 ? activeEmployees.map((employee) => (
            <div key={employee.id} className="mm-row-hover flex items-center justify-between rounded-xl border bg-card/50 px-4 py-3 transition-all hover:shadow-sm">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-muted flex items-center justify-center font-medium text-muted-foreground text-xs">
                  {employee.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold">{employee.name}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-tight">{employee.jobTitle || "Employee"}</p>
                </div>
              </div>
              <PresenceBadge status={employee.presenceStatus} />
            </div>
          )) : (
            <div className="col-span-full py-8 text-center text-sm italic text-muted-foreground border-2 border-dashed rounded-xl">
              No other teammates are currently online.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

    </motion.div>
  )
}
