import { Link } from "react-router-dom"
import { useState, useRef } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthShell from "@/components/auth/AuthShell"
import { authService } from "@/api/services/auth.service"
import { isValidEmail } from "@/lib/validators"
import CaptchaCheckbox from "@/components/auth/CaptchaCheckbox"
import ReCAPTCHA from "react-google-recaptcha"
import { toast } from "react-hot-toast"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [infoMessage, setInfoMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const recaptchaRef = useRef<ReCAPTCHA>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setEmailError("")
    
    if (!email.trim()) {
      setEmailError("Email is required.")
      return
    } else if (!isValidEmail(email.trim())) {
      setEmailError("Enter a valid email address.")
      return
    }

    if (!captchaToken) {
      toast.error("Please complete the captcha.")
      return
    }

    setIsSubmitting(true)
    authService.forgotPassword(email.trim().toLowerCase(), captchaToken || undefined)
      .then((response) => {
        const msg = response.resetToken ? `Reset token: ${response.resetToken}` : "Reset link sent."
        setInfoMessage(msg)
        toast.success("Check your email for reset instructions.")
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to send reset link.")
        setCaptchaToken(null)
        if (recaptchaRef.current) {
          recaptchaRef.current.reset()
        }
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
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Forgot Password?</h1>
          <p className="mt-0.5 text-[10px] text-slate-500 dark:text-white/50">
            Enter your email for a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          <div className="space-y-2">
            <div className="space-y-0.5">
              <Label htmlFor="email" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="name@company.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-8 w-full bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:bg-white dark:focus:bg-white/[0.05] transition-all text-xs"
              />
              {emailError ? <p className="text-[9px] text-destructive leading-tight">{emailError}</p> : null}
              {infoMessage ? <p className="text-[9px] mt-1 text-emerald-600 dark:text-emerald-400">{infoMessage}</p> : null}
            </div>

            <div className="pt-0.5 flex justify-center">
              <CaptchaCheckbox ref={recaptchaRef} onVerify={setCaptchaToken} />
            </div>
          </div>

          <Button 
            className="h-9 w-full font-semibold text-xs transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 shadow-lg shadow-primary/20 dark:bg-white dark:text-black dark:hover:bg-white/90" 
            type="submit" 
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="mr-2 size-3 animate-spin" /> : null}
            Send reset link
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
