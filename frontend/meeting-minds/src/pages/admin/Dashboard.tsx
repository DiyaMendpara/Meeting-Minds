import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, ClipboardList, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { adminService } from "@/api/services/admin.service"
import type { Task } from "@/api/services/task.service"
import PresenceBadge from "@/components/common/PresenceBadge"
import { AreaTrendChart, DonutChart } from "@/components/common/SimpleCharts"
import { motion } from "framer-motion"

function isCompleted(task: Task) {
  return task.status === "Completed"
}

export default function AdminDashboard() {
  const [stats, setStats] = useState([
    { label: "Total Employees", value: "0", icon: Users, color: "text-purple-700", bg: "from-purple-500/15 to-purple-500/5", iconBg: "bg-purple-500/15", ring: "ring-purple-500/20" },
    { label: "Meetings", value: "0", icon: Calendar, color: "text-blue-500", bg: "from-blue-500/15 to-blue-500/5", iconBg: "bg-blue-500/15", ring: "ring-blue-500/20" },
    { label: "Pending Tasks", value: "0", icon: ClipboardList, color: "text-amber-600", bg: "from-amber-500/15 to-amber-500/5", iconBg: "bg-amber-500/15", ring: "ring-amber-500/20" },
    { label: "Completed Tasks", value: "0", icon: CheckCircle2, color: "text-emerald-500", bg: "from-emerald-500/15 to-emerald-500/5", iconBg: "bg-emerald-500/15", ring: "ring-emerald-500/20" },
  ])
  const [activeEmployees, setActiveEmployees] = useState<any[]>([])
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [trend, setTrend] = useState([
    { label: "W1", value: 0 },
    { label: "W2", value: 0 },
    { label: "W3", value: 0 },
    { label: "W4", value: 0 },
  ])

  useEffect(() => {
    Promise.all([
      adminService.getEmployees().catch(() => []),
      adminService.getMeetings().catch(() => []),
      adminService.getTasks().catch(() => []),
    ]).then(([employees, meetings, tasks]) => {
      const pendingTasksList = tasks.filter((task) => !isCompleted(task))
      const completedTasksList = tasks.filter(isCompleted)
      const onlineEmployees = employees.filter((employee) => employee.presenceStatus === "online")
      const topEmployees = [...employees].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 5)

      setStats([
        { label: "Total Employees", value: employees.length.toString(), icon: Users, color: "text-purple-700", bg: "from-purple-500/15 to-purple-500/5", iconBg: "bg-purple-500/15", ring: "ring-purple-500/20" },
        { label: "Meetings", value: meetings.length.toString(), icon: Calendar, color: "text-blue-500", bg: "from-blue-500/15 to-blue-500/5", iconBg: "bg-blue-500/15", ring: "ring-blue-500/20" },
        { label: "Pending Tasks", value: pendingTasksList.length.toString(), icon: ClipboardList, color: "text-amber-600", bg: "from-amber-500/15 to-amber-500/5", iconBg: "bg-amber-500/15", ring: "ring-amber-500/20" },
        { label: "Completed Tasks", value: completedTasksList.length.toString(), icon: CheckCircle2, color: "text-emerald-500", bg: "from-emerald-500/15 to-emerald-500/5", iconBg: "bg-emerald-500/15", ring: "ring-emerald-500/20" },
      ])

      setActiveEmployees(onlineEmployees)
      setLeaderboard(topEmployees)

      const weekBuckets = [0, 0, 0, 0]
      completedTasksList.forEach((task) => {
        const completedDate = new Date(task.completedDate || task.createdAt)
        const diffDays = Math.floor((Date.now() - completedDate.getTime()) / (1000 * 60 * 60 * 24))
        const bucket = Math.min(3, Math.max(0, 3 - Math.floor(diffDays / 7)))
        weekBuckets[bucket] += 1
      })

      setTrend([
        { label: "W1", value: weekBuckets[0] },
        { label: "W2", value: weekBuckets[1] },
        { label: "W3", value: weekBuckets[2] },
        { label: "W4", value: weekBuckets[3] },
      ])
    })
  }, [])

  const { user } = useAuth()
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-wide uppercase mb-1">
          Dashboard
        </h2>
          <p className="text-muted-foreground">Live activity, collaboration health, and employee performance at a glance.</p>
        </div>
        <Button asChild className="rounded-2xl shadow-lg transition-transform hover:scale-105">
          <Link to="/admin/meetings/create">
            <Calendar className="mr-2 size-4" /> Create Meeting
          </Link>
        </Button>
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

      <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <div className="rounded-2xl border overflow-hidden shadow-sm bg-card/30">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Delivery Momentum</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Completed task trend across the last four weeks.</p>
          </div>
          <div className="p-6">
            <AreaTrendChart points={trend} />
          </div>
        </div>

        <div className="rounded-2xl border overflow-hidden shadow-sm bg-card/30">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Resource Allocation</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Pending vs Completed work balance.</p>
          </div>
          <div className="p-6">
            <DonutChart
              points={[
                { label: "Pending", value: Number(stats[2].value), color: "var(--chart-1)" },
                { label: "Completed", value: Number(stats[3].value), color: "var(--chart-2)" },
                { label: "Meetings", value: Number(stats[1].value), color: "var(--chart-4)" },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border overflow-hidden shadow-sm">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Live Activity</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Real-time presence of employees in the workspace.</p>
          </div>
          <div className="p-6 space-y-3">
            {activeEmployees.length ? activeEmployees.map((employee) => (
              <div key={employee.id} className="mm-row-hover flex items-center justify-between rounded-xl border bg-card/50 px-4 py-3 transition-all hover:shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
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
              <div className="py-12 text-center text-sm italic text-muted-foreground border-2 border-dashed rounded-xl">
                No employees are currently marked online.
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
              <Link to="/admin/analytics">Analytics</Link>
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
                    <tr key={employee.id} className="mm-row-hover group transition-colors">
                      <td className="px-6 py-4 text-center">
                        <span className={`flex size-7 mx-auto items-center justify-center rounded-full text-[10px] font-bold ${
                          index === 0 ? "bg-yellow-100 text-yellow-700 border border-yellow-200 shadow-sm" : 
                          "bg-primary/10 text-primary border border-primary/20"
                        }`}>{index + 1}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold">{employee.name}</div>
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
    </motion.div>
  )
}
