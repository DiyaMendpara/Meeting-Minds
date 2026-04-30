import { useState, useRef } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthShell from "@/components/auth/AuthShell"
import { authService } from "@/api/services/auth.service"
import CaptchaCheckbox from "@/components/auth/CaptchaCheckbox"
import { isValidEmail, validatePassword } from "@/lib/validators"
import { useAuthContext } from "@/contexts/AuthContext"
import ReCAPTCHA from "react-google-recaptcha"
import { toast } from "react-hot-toast"

export default function Signup() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [nameError, setNameError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [organizationNameError, setOrganizationNameError] = useState("")
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [organizationName, setOrganizationName] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuthContext()
  const navigate = useNavigate()
  const recaptchaRef = useRef<ReCAPTCHA>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setNameError("")
    setEmailError("")
    setPasswordError("")
    setOrganizationNameError("")
    
    let hasError = false

    if (!organizationName.trim()) {
      setOrganizationNameError("Organization name is required.")
      hasError = true
    }

    if (!name.trim()) {
      setNameError("Full name is required.")
      hasError = true
    }

    if (!email.trim()) {
      setEmailError("Email is required.")
      hasError = true
    } else if (!isValidEmail(email.trim())) {
      setEmailError("Enter a valid email address.")
      hasError = true
    }

    const nextPasswordError = validatePassword(password)
    if (nextPasswordError) {
      setPasswordError(nextPasswordError)
      hasError = true
    }

    if (hasError) return

    if (!captchaToken) {
      toast.error("Please complete the captcha.")
      return
    }

    const normalizedEmail = email.trim().toLowerCase()
    setIsSubmitting(true)

    authService.signup({
      name: name.trim(),
      email: normalizedEmail,
      password: password,
      role: "admin",
      organizationName: organizationName.trim() || undefined,
      captchaToken: captchaToken || undefined,
    })
    .then((response) => {
      login(response.token, response.user)
      navigate("/admin", { replace: true })
    })
    .catch((err) => {
      toast.error(err.response?.data?.message || "Signup failed.")
      setCaptchaToken(null)
      if (recaptchaRef.current) {
        recaptchaRef.current.reset()
      }
    })
    .finally(() => {
      setIsSubmitting(false)
    })
  }


  return (
    <AuthShell>
      <div className="w-full">
        <div className="mb-3 flex flex-col items-center text-center">
          <div className="lg:hidden mb-3 animate-in fade-in zoom-in duration-500">
            <img src="/images/mm_dark.png" alt="Meeting Minds" className="h-7 w-auto dark:hidden" />
            <img src="/images/mm_light.png" alt="Meeting Minds" className="h-7 w-auto hidden dark:block" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Create Account</h1>
          <p className="mt-0.5 text-[10px] text-slate-500 dark:text-white/50">
            Register your organization
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          <div className="space-y-2">
            <div className="space-y-0.5">
              <Label htmlFor="orgName" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Organization Name</Label>
              <Input 
                id="orgName" 
                placeholder="Acme Inc." 
                value={organizationName} 
                onChange={(e) => setOrganizationName(e.target.value)} 
                className="h-8 w-full bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:bg-white dark:focus:bg-white/[0.05] transition-all text-xs"
              />
              {organizationNameError ? <p className="text-[9px] text-destructive leading-tight">{organizationNameError}</p> : null}
            </div>

            <div className="space-y-0.5">
              <Label htmlFor="name" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Full Name</Label>
              <Input 
                id="name" 
                placeholder="John Doe" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="h-8 w-full bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:bg-white dark:focus:bg-white/[0.05] transition-all text-xs"
              />
              {nameError ? <p className="text-[9px] text-destructive leading-tight">{nameError}</p> : null}
            </div>

            <div className="space-y-0.5">
              <Label htmlFor="email" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="admin@meetingminds.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-8 w-full bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:bg-white dark:focus:bg-white/[0.05] transition-all text-xs"
              />
              {emailError ? <p className="text-[9px] text-destructive leading-tight">{emailError}</p> : null}
            </div>

            <div className="space-y-0.5">
              <Label htmlFor="password" name="password" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Password"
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

            <div className="pt-0.5 flex justify-center">
              <CaptchaCheckbox ref={recaptchaRef} onVerify={setCaptchaToken} />
            </div>
          </div>

          <Button 
            type="submit" 
            className="h-9 w-full font-semibold text-xs transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 shadow-lg shadow-primary/20 dark:bg-white dark:text-black dark:hover:bg-white/90" 
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="size-3 animate-spin mr-2" /> : null}
            Create Account
          </Button>
        </form>

        <p className="mt-3 text-center text-[10px] text-slate-500 dark:text-white/40">
          Have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
