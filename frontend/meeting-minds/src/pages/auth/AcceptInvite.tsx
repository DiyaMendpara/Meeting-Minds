import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthShell from "@/components/auth/AuthShell"
import { authService } from "@/api/services/auth.service"
import { validatePassword } from "@/lib/validators"

export default function AcceptInvite() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [inviteError, setInviteError] = useState("")
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!email) {
      setInviteError("Invalid invite link.")
      return
    }

    authService.checkInviteStatus(email).then((res) => {
      if (!res.exists) {
        setInviteError("User not found.")
      } else if (res.isActive) {
        setInviteError("Account already active.")
      } else {
        setInviteError("")
      }
    }).catch(() => {
      setInviteError("Error checking invite status.")
    })
  }, [email])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (inviteError || !email) return
    const passwordError = validatePassword(password)
    if (passwordError) {
      setInviteError(passwordError)
      return
    }
    if (password !== confirmPassword) {
      setInviteError("Passwords do not match.")
      return
    }

    authService.activateAccount(email, password).then(() => {
      setSuccess(true)
    }).catch(() => {
      setInviteError("Failed to activate account. Please try again.")
    })
  }

  if (success) {
    return (
      <AuthShell>
        <div className="landing-card w-full p-8 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-white dark:bg-background text-primary">
            <CheckCircle2 className="size-6" />
          </div>
          <h1 className="mt-5 text-3xl font-semibold text-primary">Account activated</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your employee account is active. Sign in to access your workspace.
          </p>
          <Button className="mt-6 w-full" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <div className="landing-card w-full p-8">
        <div className="text-center">
          <h1 className="text-3xl font-semibold text-primary">Accept invite</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Set your password to activate your account for {email}.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <Input id="password" type="password" placeholder="********" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input id="confirmPassword" type="password" placeholder="********" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            {inviteError ? <p className="text-xs text-destructive">{inviteError}</p> : null}
          </div>

          <Button type="submit" className="mt-6 w-full" disabled={!!inviteError}>
            Activate account
          </Button>
        </form>
      </div>
    </AuthShell>
  )
}
