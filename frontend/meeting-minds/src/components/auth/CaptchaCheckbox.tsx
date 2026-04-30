import { useEffect, useState, forwardRef } from "react"
import ReCAPTCHA from "react-google-recaptcha"

interface CaptchaCheckboxProps {
  onVerify: (token: string | null) => void
}

const CaptchaCheckbox = forwardRef<ReCAPTCHA, CaptchaCheckboxProps>(({ onVerify }, ref) => {
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const siteKey = import.meta.env.VITE_GOOGLE_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark")
    setTheme(isDark ? "dark" : "light")

    const observer = new MutationObserver(() => {
      const isDark = document.documentElement.classList.contains("dark")
      setTheme(isDark ? "dark" : "light")
    })

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex w-full items-center justify-center py-2">
      <ReCAPTCHA
        ref={ref}
        key={theme}
        sitekey={siteKey}
        onChange={onVerify}
        theme={theme}
      />
    </div>
  )
})

CaptchaCheckbox.displayName = "CaptchaCheckbox"

export default CaptchaCheckbox
