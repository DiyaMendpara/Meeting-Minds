import { Link } from "react-router-dom"
import { User } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"

export default function AdminSettings() {
  const { user } = useAuth()
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Settings</h2>
        <p className="text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/admin/profile">
          <div className="mm-row-hover rounded-2xl border p-5 flex items-center gap-3">
            <User className="size-5 text-primary" />
            <div>
              <p className="font-semibold">Profile</p>
              <p className="text-sm text-muted-foreground">View and edit your name, email, and security settings.</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}

