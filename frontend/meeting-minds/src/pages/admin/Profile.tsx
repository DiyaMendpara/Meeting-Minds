import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { KeyRound, User, LogOut, Loader2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useState } from "react"
import { userService } from "@/api/services/user.service"
import { toast } from "react-hot-toast"
import { useAuthContext } from "@/contexts/AuthContext"

export default function AdminProfile() {
  const { logout, user } = useAuth()
  const { updateUser } = useAuthContext()
  const navigate = useNavigate()
  
  const [name, setName] = useState(user?.name || "")
  const [isSaving, setIsSaving] = useState(false)

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Name cannot be empty")
      return
    }

    setIsSaving(true)
    try {
      const updatedUser = await userService.updateProfile({ name: name.trim() })
      updateUser(updatedUser)
      toast.success("Profile updated successfully")
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update profile")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Profile</h2>
        <p className="text-muted-foreground">View and edit your admin profile.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border overflow-hidden">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <User className="size-5 text-primary" />
              Personal details
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Update your basic identity information.</p>
          </div>
          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Full name</Label>
              <Input 
                id="name" 
                className="rounded-xl border-2"
                placeholder="Enter your name" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Email address</Label>
              <Input id="email" type="email" placeholder="Email" defaultValue={user?.email} disabled className="bg-muted/30 rounded-xl border-2" />
              <p className="text-[10px] text-muted-foreground italic">Email changes are restricted for security.</p>
            </div>
            <div className="pt-4 flex justify-end border-t">
              <Button onClick={handleSave} disabled={isSaving} className="rounded-xl shadow-lg shadow-primary/20 px-8">
                {isSaving && <Loader2 className="mr-2 size-4 animate-spin" />}
                Save profile
              </Button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border overflow-hidden">
          <div className="bg-muted/50 border-b px-6 py-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <KeyRound className="size-5 text-primary" />
              Security & Session
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Manage your password and active session.</p>
          </div>
          <div className="p-6 space-y-8">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">Change Password</h4>
              <p className="text-sm text-muted-foreground">Change your password from your profile security settings.</p>
              <Button variant="outline" asChild className="rounded-xl border-2 w-full sm:w-auto">
                <Link to="/admin/change-password">Configure new password</Link>
              </Button>
            </div>
            <div className="space-y-3 pt-6 border-t">
              <h4 className="text-sm font-semibold">Sign Out</h4>
              <p className="text-sm text-muted-foreground">Safely terminate your current session on this device.</p>
              <Button 
                variant="destructive" 
                className="rounded-xl shadow-lg shadow-destructive/10 w-full sm:w-auto"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 size-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
