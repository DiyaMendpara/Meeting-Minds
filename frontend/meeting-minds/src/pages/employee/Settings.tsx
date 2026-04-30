import { Link } from "react-router-dom"
import { User } from "lucide-react"

export default function EmployeeSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Settings</h2>
        <p className="text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Link to="/employee/profile" className="group">
          <div className="mm-row-hover h-full rounded-2xl border p-6 flex flex-col gap-4 bg-card/30 transition-all hover:shadow-md">
            <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <User className="size-6 text-primary" />
            </div>
            <div>
              <p className="font-bold text-lg">Identity & Security</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Update your personal information, email address, and account password.</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}
