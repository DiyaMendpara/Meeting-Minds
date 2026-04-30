import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/contexts/ThemeContext"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import { LayoutGrid, LogOut } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useState, useEffect } from "react"

type NavbarProps = {
  showLogo?: boolean
  showAuthButtons?: boolean
}

export default function Navbar({
  showLogo = true,
  showAuthButtons = true,
}: NavbarProps) {
  const { theme } = useTheme()
  const { isAuthenticated, logout } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const logoSrc =
    theme === "dark"
      ? "/images/mm_light.png"
      : "/images/mm_dark.png"

  return (
    <header
      className={`mm-topbar-surface sticky top-0 z-50 flex items-center justify-between px-6 py-4 transition-colors ${
        isScrolled ? "" : "border-b-transparent bg-transparent backdrop-blur-md dark:bg-background/80"
      }`}
    >
      <div className="flex items-center gap-2">
        {showLogo && (
          <Link to="/">
            <img
              src={logoSrc}
              className="h-10 w-auto object-contain"
              alt="Meeting Minds"
            />
          </Link>
        )}
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        {showAuthButtons && !isAuthenticated && (
          <>
            <Button variant="ghost" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link to="/signup">Get started</Link>
            </Button>
          </>
        )}

        {isAuthenticated && (
          <>
            <Link
              to="/admin"
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <LayoutGrid className="h-4 w-4" />
              Admin
            </Link>
            <Link
              to="/employee"
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <LayoutGrid className="h-4 w-4" />
              Employee
            </Link>
            <Button variant="outline" size="sm" onClick={logout} className="gap-2">
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
