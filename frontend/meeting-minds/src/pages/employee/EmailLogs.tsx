import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search, Mail } from "lucide-react"
import { notificationService, type EmailLog } from "@/api/services/notification.service"
import { useAuth } from "@/hooks/useAuth"

function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString()
}

export default function EmployeeEmailLogs() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<EmailLog[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (!user) return

    notificationService.getMyNotifications().then((data) => {
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - 90)
      
      const filteredData = data
        .filter((e) => new Date(e.sentAt) > cutoff)
        .reverse()
        
      setLogs(filteredData)
    })
  }, [user])

  const filtered = logs.filter((log) => log.subject.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Email logs</h2>
        <p className="text-muted-foreground">View emails sent to you (assignments, reminders, invites).</p>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Search className="size-4 text-muted-foreground" />
        <Input
          placeholder="Search by subject..."
          className="rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-2xl border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50 border-b">
            <TableRow>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest">Subject</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest">Category</TableHead>
              <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest">Sent Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y">
            {filtered.map((log) => (
              <TableRow key={log.id} className="mm-row-hover group">
                <TableCell className="px-6 py-4 font-semibold text-sm">{log.subject}</TableCell>
                <TableCell className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase text-primary border border-primary/20">
                    <Mail className="size-3" /> {log.type}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-4 text-xs text-muted-foreground">{formatDate(log.sentAt)}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="px-6 py-12 text-center text-sm text-muted-foreground italic">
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
