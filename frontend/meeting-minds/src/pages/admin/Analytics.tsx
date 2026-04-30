import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { BarChart3, TrendingUp, Users, CheckCircle, Trophy, AlertTriangle } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { adminService, type Employee } from "@/api/services/admin.service"
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer 
} from 'recharts'
import { motion } from "framer-motion"



export default function AdminAnalytics() {
  const [stats, setStats] = useState<any>(null)
  const [leaderboard, setLeaderboard] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminService.getStats(),
      adminService.getLeaderboard()
    ]).then(([statsData, leaderboardData]) => {
      setStats(statsData)
      setLeaderboard(leaderboardData)
      setLoading(false)
    }).catch(err => {
      console.error("Failed to fetch analytics", err)
      setLoading(false)
    })
  }, [])

  if (loading || !stats) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const taskData = [
    { name: 'Pending', value: Number(stats.taskStats.pending) || 0, color: '#6366f1' },
    { name: 'Completed', value: Number(stats.taskStats.completed) || 0, color: '#10b981' },
    { name: 'Overdue', value: Number(stats.taskStats.overdue) || 0, color: '#f59e0b' },
  ]

  const totalTasks = taskData.reduce((acc, curr) => acc + curr.value, 0)
  const activeSegments = taskData.filter(t => t.value > 0).length

  const metrics = [
    { label: "Total Meetings", value: stats.meetingsCount, icon: BarChart3, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Active Employees", value: stats.employeesCount, icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "Completed Tasks", value: stats.taskStats.completed, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Overdue Tasks", value: stats.taskStats.overdue, icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10" },
  ]

  const { user: _user } = useAuth()
  console.log("Analytics for", _user?.name);


  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 pb-12"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-wide uppercase mb-1">Analytics</h2>
        <p className="text-muted-foreground">Comprehensive performance metrics and organization-wide productivity tracking.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, color, bg }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between rounded-2xl border p-6 bg-card/30 shadow-sm transition-all hover:shadow-md"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{label}</p>
              <span className={`text-3xl font-bold ${color} tracking-tight`}>{value}</span>
            </div>
            <div className={`size-12 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon className={`size-6 ${color} opacity-90`} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border overflow-hidden shadow-sm bg-card/30 flex flex-col"
        >
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="size-5 text-primary" />
              Task Health
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Global distribution of task completion statuses.</p>
          </div>
          <div className="p-6 flex-1 flex flex-col justify-center">
            <div className="h-[280px] w-full relative">
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-4xl font-black text-foreground tracking-tighter">{totalTasks}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total Tasks</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskData}
                    cx="50%"
                    cy="50%"
                    innerRadius={85}
                    outerRadius={105}
                    paddingAngle={activeSegments <= 1 ? 0 : 4}
                    cornerRadius={6}
                    dataKey="value"
                    stroke="none"
                    animationBegin={0}
                    animationDuration={1500}
                  >
                    {taskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} className="outline-none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-8 px-4">
              {taskData.map((item) => (
                <div key={item.name} className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-muted/30 border border-transparent hover:border-primary/10 transition-all">
                  <div className="size-2 rounded-full mb-1" style={{ backgroundColor: item.color }} />
                  <span className="text-xl font-bold text-foreground leading-none">{item.value}</span>
                  <span className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground opacity-70">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border overflow-hidden shadow-sm bg-card/30"
        >
          <div className="bg-muted/50 border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Trophy className="size-5 text-yellow-500" />
                Top Performers
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Leaderboard by completion efficiency.</p>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl border-2" asChild>
              <Link to="/admin/employees">View full list</Link>
            </Button>
          </div>
          <div className="p-0">
            <table className="w-full text-left">
              <thead className="text-[10px] uppercase tracking-widest bg-muted/30 text-muted-foreground border-b">
                <tr>
                  <th className="px-6 py-4 font-bold w-20 text-center">Rank</th>
                  <th className="px-6 py-4 font-bold">Employee</th>
                  <th className="px-6 py-4 font-bold text-center w-24">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {leaderboard.slice(0, 5).map((user, index) => (
                  <tr key={user.id} className="mm-row-hover group transition-colors">
                    <td className="px-6 py-4 text-center">
                      <span className={`flex size-7 mx-auto items-center justify-center rounded-full text-xs font-bold ${
                        index === 0 ? "bg-yellow-100 text-yellow-700 border border-yellow-200" : 
                        index === 1 ? "bg-slate-100 text-slate-700 border border-slate-200" :
                        index === 2 ? "bg-orange-100 text-orange-700 border border-orange-200" :
                        "bg-primary/10 text-primary border border-primary/20"
                      }`}>{index + 1}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-sm">{user.name}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-widest opacity-60">{user.jobTitle || user.role}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-bold text-primary">{user.score || 0}</span>
                    </td>
                  </tr>
                ))}
                {leaderboard.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-sm text-muted-foreground italic">No performance data recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
