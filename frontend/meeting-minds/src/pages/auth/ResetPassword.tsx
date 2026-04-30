import { Link, useSearchParams, useNavigate } from "react-router-dom"
import { useState } from "react"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthShell from "@/components/auth/AuthShell"
import { authService } from "@/api/services/auth.service"
import { validatePassword } from "@/lib/validators"
import { toast } from "react-hot-toast"

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [passwordError, setPasswordError] = useState("")
  const [confirmPasswordError, setConfirmPasswordError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError("")
    setConfirmPasswordError("")
    
    const token = searchParams.get("token") || ""
    if (!token) {
      toast.error("Reset token is missing.")
      return
    }

    const nextPasswordError = validatePassword(password)
    if (nextPasswordError) {
      setPasswordError(nextPasswordError)
      return
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your password.")
      return
    }

    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.")
      return
    }

    setIsSubmitting(true)
    authService.resetPassword(token, password)
      .then(() => {
        toast.success("Password reset successful!")
        setTimeout(() => navigate("/login"), 2000)
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to reset password.")
      })
      .finally(() => setIsSubmitting(false))
  }

  return (
    <AuthShell>
      <div className="w-full">
        <div className="mb-3 flex flex-col items-center text-center">
          <div className="lg:hidden mb-3 animate-in fade-in zoom-in duration-500">
            <img src="/images/mm_dark.png" alt="Meeting Minds" className="h-7 w-auto dark:hidden" />
            <img src="/images/mm_light.png" alt="Meeting Minds" className="h-7 w-auto hidden dark:block" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Reset Password</h1>
          <p className="mt-0.5 text-[10px] text-slate-500 dark:text-white/50">
            Enter a new password below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          <div className="space-y-2">
            <div className="space-y-0.5">
              <Label htmlFor="password" name="password" className="text-[10px] font-medium text-slate-700 dark:text-white/70">New Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="********" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="h-8 w-full bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:bg-white dark:focus:bg-white/[0.05] pr-8 transition-all text-xs"
                />
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-0 h-full w-8 text-slate-400 dark:text-white/20 hover:text-primary dark:hover:text-sky-400 hover:bg-transparent transition-colors duration-200"
                >
                  {showPassword ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                </Button>
              </div>
              {passwordError ? <p className="text-[9px] text-destructive leading-tight">{passwordError}</p> : null}
            </div>

            <div className="space-y-0.5">
              <Label htmlFor="confirm" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Confirm Password</Label>
              <Input 
                id="confirm" 
                type="password" 
                placeholder="********" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                className="h-8 w-full bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:bg-white dark:focus:bg-white/[0.05] transition-all text-xs"
              />
              {confirmPasswordError ? <p className="text-[9px] text-destructive leading-tight">{confirmPasswordError}</p> : null}
            </div>
          </div>

          <Button 
            className="h-9 w-full font-semibold text-xs transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 shadow-lg shadow-primary/20 dark:bg-white dark:text-black dark:hover:bg-white/90" 
            type="submit" 
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="mr-2 size-3 animate-spin" /> : null}
            Reset Password
          </Button>
        </form>

        <p className="mt-3 text-center text-[10px]">
          <Link to="/login" className="font-semibold text-slate-500 dark:text-white/40 hover:text-primary transition-colors hover:underline">
            {'<-'} Back to sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
