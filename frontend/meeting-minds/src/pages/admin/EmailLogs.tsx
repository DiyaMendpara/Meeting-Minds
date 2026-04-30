import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search, Mail, Trash2 } from "lucide-react"
import { adminService } from "@/api/services/admin.service"
import type { EmailLog } from "@/api/services/notification.service"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString()
}

export default function EmailLogs() {
  const [logs, setLogs] = useState<EmailLog[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    refreshLogs()
  }, [])

  const refreshLogs = () => {
    adminService.getAllEmails().then((data) => {
      setLogs([...data].reverse())
    })
  }

  const filtered = logs.filter((log) => {
    const q = search.toLowerCase()
    return log.to.toLowerCase().includes(q) || log.subject.toLowerCase().includes(q)
  })

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this email log?")) {
      adminService.deleteEmail(id).then(() => {
        refreshLogs()
      })
    }
  }

  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Email Logs</h2>
        <p className="text-muted-foreground">Monitor automated task assignment emails sent to employees.</p>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Search className="size-4 text-muted-foreground" />
        <Input
          placeholder="Search by recipient or subject..."
          className="rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-2xl border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50 border-b">
            <TableRow>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest">Recipient</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest">Subject</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest">Category</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest">Sent Date</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y">
            {filtered.map((log) => (
              <TableRow key={log.id} className="mm-row-hover group">
                <TableCell className="px-6 py-4 font-semibold text-sm">{log.to}</TableCell>
                <TableCell className="px-6 py-4 text-sm text-muted-foreground">{log.subject}</TableCell>
                <TableCell className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase text-primary border border-primary/20">
                    <Mail className="size-3" /> {log.type}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-4 text-xs text-muted-foreground">{formatDate(log.sentAt)}</TableCell>
                <TableCell className="px-6 py-4 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 rounded-xl text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDelete(log.id)}
                    title="Delete log entry"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="px-6 py-12 text-center text-sm text-muted-foreground italic">
                  No email logs found matching your search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
