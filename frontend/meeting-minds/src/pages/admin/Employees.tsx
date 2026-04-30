import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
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
import { Plus, Search, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"
import { adminService } from "@/api/services/admin.service"
import type { Employee } from "@/api/services/admin.service"
import PresenceBadge from "@/components/common/PresenceBadge"
import StatusBadge from "@/components/common/StatusBadge"
import { motion } from "framer-motion"
import { toast } from "react-hot-toast"

function lastSeen(value?: string) {
  if (!value) return "No activity yet"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}

export default function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [search, setSearch] = useState("")
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("all")
  const [presenceFilter, setPresenceFilter] = useState("all")

  useEffect(() => {
    refreshEmployees()
  }, [])

  const refreshEmployees = () => {
    adminService.getEmployees().then((data) => {
      const sorted = [...data].sort((a, b) => {
        if ((a.presenceStatus || "offline") === (b.presenceStatus || "offline")) return (b.score || 0) - (a.score || 0)
        return (a.presenceStatus || "offline") === "online" ? -1 : 1
      })
      setEmployees(sorted)
    })
  }

  const handleToggleEmployee = (employee: Employee) => {
    const shouldActivate = employee.status !== "active"
    adminService.updateUserStatus(employee.email, shouldActivate).then(() => {
      setEditingEmployeeId(null)
      toast.success(`Employee ${shouldActivate ? 'activated' : 'deactivated'}`)
      refreshEmployees()
    })
  }

  const handleDeleteEmployee = (email: string) => {
    if (confirm(`Are you sure you want to permanently delete employee ${email}? This action cannot be undone.`)) {
      adminService.deleteEmployee(email).then(() => {
        toast.success("Employee deleted successfully")
        refreshEmployees()
      }).catch(() => {
        toast.error("Failed to delete employee")
      })
    }
  }

  const filteredEmployees = employees.filter((emp) => {
    const query = search.toLowerCase()
    const roleOrTitle = (emp.jobTitle || emp.role).toLowerCase()

    if (statusFilter !== "all" && emp.status !== statusFilter) return false
    if (presenceFilter !== "all" && (emp.presenceStatus || "offline") !== presenceFilter) return false

    return (
      emp.name.toLowerCase().includes(query) ||
      emp.email.toLowerCase().includes(query) ||
      roleOrTitle.includes(query)
    )
  })

  const { user } = useAuth()
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-wide uppercase mb-1">Employees</h2>
          <p className="text-muted-foreground">Manage activation, live presence, and annual task scores for employees.</p>
        </div>
        <Button className="shrink-0 rounded-xl px-6 shadow-lg shadow-primary/20" asChild>
          <Link to="/admin/employees/add">
            <Plus className="size-4 mr-2" />
            Add employee
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search employees..." className="pl-11 rounded-xl" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="mm-select min-w-[150px]">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select value={presenceFilter} onChange={(e) => setPresenceFilter(e.target.value)} className="mm-select min-w-[150px]">
          <option value="all">All presence</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
        </select>
      </div>

      <div className="rounded-2xl border overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50 border-b">
            <TableRow>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest whitespace-nowrap">Name</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest whitespace-nowrap">Role / Title</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest whitespace-nowrap">Presence</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest whitespace-nowrap">Score</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest whitespace-nowrap">Last seen</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-center whitespace-nowrap">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y">
            {filteredEmployees.length > 0 ? filteredEmployees.map((employee) => {
              const isEditing = editingEmployeeId === employee.id
              const isActive = employee.status === "active"

              return (
                <TableRow key={employee.email} className="mm-row-hover group transition-colors">
                  <TableCell className="px-6 py-4">
                    <div className="font-bold">{employee.name}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-tight">{employee.email}</div>
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-sm">{employee.jobTitle || employee.role}</TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <PresenceBadge status={employee.presenceStatus} />
                      <StatusBadge status={employee.status} />
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 font-bold text-primary">{employee.score || 0}</TableCell>
                  <TableCell className="px-6 py-4 text-xs text-muted-foreground">{lastSeen(employee.lastActiveAt)}</TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    {isEditing ? (
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className={isActive ? "rounded-xl border-red-500/35 text-red-500" : "rounded-xl border-emerald-500/35 text-emerald-600 dark:text-emerald-300"}
                          onClick={() => handleToggleEmployee(employee)}
                        >
                          {isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button variant="ghost" size="sm" className="rounded-xl hover:bg-[#1e3a5f] hover:text-white" onClick={() => setEditingEmployeeId(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="rounded-xl font-bold text-xs hover:bg-[#1e3a5f] hover:text-white"
                          onClick={() => setEditingEmployeeId(employee.id)}
                        >
                          Access
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="size-8 rounded-xl text-muted-foreground hover:bg-[#1e3a5f] hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                          onClick={() => handleDeleteEmployee(employee.email)}
                          title="Delete employee"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )
            }) : (
              <TableRow>
                <TableCell colSpan={6} className="px-6 py-12 text-center font-medium italic text-muted-foreground">
                  No employees found matching your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  )
}
