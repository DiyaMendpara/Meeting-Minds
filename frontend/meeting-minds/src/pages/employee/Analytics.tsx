import { useEffect, useState } from "react"
import { CheckCircle, Clock, TrendingUp } from "lucide-react"
import { taskService } from "@/api/services/task.service"
import { useAuth } from "@/hooks/useAuth"
import { AreaTrendChart, DonutChart } from "@/components/common/SimpleCharts"

export default function EmployeeAnalytics() {
  const { user } = useAuth()
  const [metrics, setMetrics] = useState([
    { label: "Tasks completed", value: "0", icon: CheckCircle, color: "text-purple-700" },
    { label: "Avg. completion time", value: "0 days", icon: Clock, color: "text-red-500" },
    { label: "On-time rate", value: "0%", icon: TrendingUp, color: "text-blue-500" },
  ])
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
    if (!user?.email) return
    taskService.getAll(user.email).then((tasks) => {
      const completed = tasks.filter((task) => task.status === "Completed")
      const onTime = completed.filter((task) => {
        const completedAt = task.completedDate || task.deadline
        const deadline = task.deadline || task.completedDate
        return completedAt && deadline ? new Date(completedAt) <= new Date(deadline) : false
      }).length
      const avgDuration = completed.length
        ? (completed.reduce((sum, task) => sum + (task.duration || 0), 0) / completed.length).toFixed(1)
        : "0"

      setMetrics([
        { label: "Tasks completed", value: String(completed.length), icon: CheckCircle, color: "text-purple-700" },
        { label: "Avg. completion time", value: `${avgDuration} days`, icon: Clock, color: "text-red-500" },
        { label: "On-time rate", value: `${completed.length ? Math.round((onTime / completed.length) * 100) : 0}%`, icon: TrendingUp, color: "text-blue-500" },
      ])

      const buckets = [0, 0, 0, 0]
      completed.forEach((task) => {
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
        { label: "Solo", value: tasks.filter((task) => (task.assignees?.length || 1) <= 1).length, color: "var(--chart-1)" },
        { label: "Collaborative", value: tasks.filter((task) => (task.assignees?.length || 1) > 1).length, color: "var(--chart-2)" },
        { label: "Overdue", value: tasks.filter((task) => task.status === "Overdue").length, color: "var(--chart-5)" },
      ])
    })
  }, [user?.email])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase mb-1">Analytics</h2>
        <p className="text-muted-foreground">See how your completion pace, score, and collaborative workload are trending.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex items-center justify-between rounded-2xl border p-6 bg-card/30 shadow-sm transition-all hover:shadow-md">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{label}</p>
              <span className={`text-3xl font-bold ${color} tracking-tight`}>{value}</span>
            </div>
            <div className="size-12 rounded-xl bg-muted/50 flex items-center justify-center">
              <Icon className={`size-6 ${color} opacity-90`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border overflow-hidden shadow-sm bg-card/30">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Personal Momentum</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Completed tasks trend over the last month.</p>
          </div>
          <div className="p-6">
            <AreaTrendChart points={trend} />
          </div>
        </div>

        <div className="rounded-2xl border overflow-hidden shadow-sm bg-card/30">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold">Workspace Portfolio</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Solo vs Team-based task distribution.</p>
          </div>
          <div className="p-6">
            <DonutChart points={mix} />
          </div>
        </div>
      </div>
    </div>
  )
}
