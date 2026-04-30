import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft } from "lucide-react"
import { adminService } from "@/api/services/admin.service"
import { toast } from "react-hot-toast"

export default function AddEmployee() {
  const { user: _user } = useAuth()
  console.log("Adding employee", _user?.name);

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [jobTitle, setJobTitle] = useState("")
  const [initialPassword, setInitialPassword] = useState("")
  const [isActive, setIsActive] = useState(false)
  const navigate = useNavigate()

  const handleSendInvite = () => {
    if (!name.trim() || !email.trim() || !initialPassword.trim()) {
      toast.error("Please fill in all required fields")
      return
    }

    if (initialPassword.length < 8) {
      toast.error("Initial password must be at least 8 characters long")
      return
    }

    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      jobTitle: jobTitle?.trim() || undefined,
      password: initialPassword,
      isActive,
    }

    adminService.addEmployee(payload).then(() => {
      toast.success(`Invite sent to ${payload.email}`)
      navigate("/admin/employees")
    }).catch((err: any) => {
      const message = err.response?.data?.message || "Failed to add employee. Please check if the email already exists.";
      toast.error(Array.isArray(message) ? message.join("\n") : message);
    })
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/admin/employees"><ArrowLeft className="size-4" /></Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Add Employee</h2>
          <p className="text-muted-foreground">Create a user + employee record with all storage fields.</p>
        </div>
      </div>

      <div className="rounded-2xl border overflow-hidden shadow-sm">
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-bold">Account Registration</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Create a new employee profile and credentials.</p>
        </div>
        
        <div className="p-6 space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Full name</Label>
              <Input
                id="name"
                placeholder="e.g. Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="jane.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="job-title" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Job title (optional)</Label>
            <Input
              id="job-title"
              placeholder="e.g. Senior Product Designer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Initial password</Label>
              <Input
                id="password"
                type="password"
                value={initialPassword}
                onChange={(e) => setInitialPassword(e.target.value)}
                className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
              />
              <p className="text-[10px] text-muted-foreground italic ml-1">Min. 8 characters required.</p>
            </div>
            <div className="flex items-center gap-3 self-center pt-2">
              <Checkbox
                id="is-active"
                checked={isActive}
                onCheckedChange={(checked: boolean) => setIsActive(checked)}
                className="rounded-md border-2"
              />
              <Label htmlFor="is-active" className="cursor-pointer font-medium text-sm">Activate account immediately</Label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-6 border-t">
            <Button variant="ghost" className="rounded-xl px-6" asChild>
              <Link to="/admin/employees">Cancel</Link>
            </Button>
            <Button onClick={handleSendInvite} className="rounded-xl shadow-lg shadow-primary/20 px-8">
              Register employee
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
