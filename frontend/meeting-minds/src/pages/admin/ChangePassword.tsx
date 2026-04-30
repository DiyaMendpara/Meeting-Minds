import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { KeyRound, Loader2 } from "lucide-react"
import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { authService } from "@/api/services/auth.service"
import { toast } from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import { validatePassword } from "@/lib/validators"

export default function AdminChangePassword() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all fields")
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match")
      return
    }

    const passwordError = validatePassword(newPassword)
    if (passwordError) {
      toast.error(passwordError)
      return
    }

    setIsUpdating(true)
    try {
      await authService.changePassword({
        currentPassword,
        newPassword
      })
      toast.success("Password updated successfully. Please sign in again.")
      
      // Auto logout after password change for security
      setTimeout(() => {
        logout()
        navigate("/login")
      }, 2000)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update password")
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Change Password</h2>
        <p className="text-muted-foreground">Update your account password.</p>
      </div>

      <div className="rounded-2xl border overflow-hidden shadow-sm max-w-2xl">
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <KeyRound className="size-5 text-primary" />
            Security Update
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Ensure your account remains secure by updating your credentials.</p>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="current" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Current password</Label>
            <Input 
              id="current" 
              type="password" 
              placeholder="••••••••" 
              className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="new" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">New password</Label>
              <Input 
                id="new" 
                type="password" 
                placeholder="••••••••" 
                className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Confirm new password</Label>
              <Input 
                id="confirm" 
                type="password" 
                placeholder="••••••••" 
                className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-6 flex justify-end border-t">
            <Button onClick={handleUpdatePassword} disabled={isUpdating} className="rounded-xl shadow-lg shadow-primary/20 px-8">
              {isUpdating && <Loader2 className="mr-2 size-4 animate-spin" />}
              Update credentials
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
