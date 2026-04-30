import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { useEffect, useMemo, useState, useRef } from "react"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthShell from "@/components/auth/AuthShell"
import { useAuthContext } from "@/contexts/AuthContext"
import { authService } from "@/api/services/auth.service"
import CaptchaCheckbox from "@/components/auth/CaptchaCheckbox"
import { decodeSSOUser, isValidEmail, validatePassword } from "@/lib/validators"
import ReCAPTCHA from "react-google-recaptcha"
import { toast } from "react-hot-toast"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const { login, user } = useAuthContext()
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const recaptchaRef = useRef<ReCAPTCHA>(null)

  useEffect(() => {
    const token = searchParams.get("token")
    const encodedUser = searchParams.get("user")
    if (!token || !encodedUser) return
    const parsedUser = decodeSSOUser(encodedUser)
    if (parsedUser) {
      login(token, parsedUser)
    }
  }, [login, searchParams])

  const redirectPath = useMemo(() => {
    const from = (location.state as { from?: string } | null)?.from
    return typeof from === "string" ? from : null
  }, [location.state])

  useEffect(() => {
    if (!user) return
    navigate(user.role === "admin" ? "/admin" : "/employee", { replace: true })
  }, [navigate, user])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setEmailError("")
    setPasswordError("")
    
    let hasError = false

    if (!email.trim()) {
      setEmailError("Email is required.")
      hasError = true
    } else if (!isValidEmail(email)) {
      setEmailError("Invalid email address.")
      hasError = true
    }

    const passwordValidationError = validatePassword(password)
    if (passwordValidationError) {
      setPasswordError(passwordValidationError)
      hasError = true
    }

    if (hasError) return

    if (!captchaToken) {
      toast.error("Please complete the captcha.")
      return
    }

    setIsLoggingIn(true)
    authService.login({
      email: email.trim().toLowerCase(),
      password: password,
      captchaToken: captchaToken || undefined,
    })
    .then((res) => {
      login(res.token, res.user)
      const defaultPath = res.user.role === "admin" ? "/admin" : "/employee"
      navigate(redirectPath && redirectPath.startsWith(defaultPath) ? redirectPath : defaultPath, { replace: true })
    })
    .catch((err) => {
      toast.error(err.response?.data?.message || "Invalid credentials.")
      setCaptchaToken(null)
      if (recaptchaRef.current) {
        recaptchaRef.current.reset()
      }
    })
    .finally(() => {
      setIsLoggingIn(false)
    })
  }

  const handleGoogleLogin = () => {
    setIsGoogleLoading(true)
    window.location.href = authService.getGoogleAuthUrl("login")
  }

  return (
    <AuthShell>
      <div className="w-full">
        <div className="mb-3 flex flex-col items-center">
          <div className="lg:hidden mb-3 animate-in fade-in zoom-in duration-500">
            <img src="/images/mm_dark.png" alt="Meeting Minds" className="h-7 w-auto dark:hidden" />
            <img src="/images/mm_light.png" alt="Meeting Minds" className="h-7 w-auto hidden dark:block" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Sign In</h1>
          <p className="mt-0.5 text-[10px] text-slate-500 dark:text-white/50">
            Get access to your account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          <div className="space-y-2">
            <div className="space-y-0.5">
              <Label htmlFor="email" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-8 w-full bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:bg-white dark:focus:bg-white/[0.05] transition-all text-xs"
              />
              {emailError ? <p className="text-[9px] text-destructive leading-tight">{emailError}</p> : null}
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" name="password" className="text-[10px] font-medium text-slate-700 dark:text-white/70">Password</Label>
                <Link to="/forgot-password" name="forgot-password" className="text-[9px] text-primary hover:underline transition-colors">
                  Forgot?
                </Link>
              </div>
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
            disabled={isLoggingIn}
          >
            {isLoggingIn ? <Loader2 className="size-3 animate-spin mr-2" /> : null}
            Sign In
          </Button>
        </form>

        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200 dark:border-white/10" />
          </div>
          <div className="relative flex justify-center text-[8px] uppercase">
            <span className="bg-white dark:bg-black px-3 text-slate-400 dark:text-white/30 tracking-widest font-medium">Or</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="h-9 w-full gap-2 border-slate-200 dark:border-white/10 bg-white dark:bg-transparent text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all text-[10px]"
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading}
        >
          {isGoogleLoading ? (
            <Loader2 className="size-3 animate-spin" />
          ) : (
            <svg className="size-3" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z"
                fill="#EA4335"
              />
            </svg>
          )}
          Google
        </Button>

        <p className="mt-3 text-center text-[10px] text-slate-500 dark:text-white/40">
          No account?{" "}
          <Link to="/signup" className="font-semibold text-primary hover:underline transition-colors">
            Sign up
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
