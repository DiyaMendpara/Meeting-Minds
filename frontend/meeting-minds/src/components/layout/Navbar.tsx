import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import { useAuth } from "@/hooks/useAuth"
import { useTheme } from "@/contexts/ThemeContext"
import UserMenu from "@/components/common/UserMenu"

interface NavbarProps {
  showLogo?: boolean
  showAuthButtons?: boolean
}

export default function Navbar({
  showLogo = true,
  showAuthButtons = true,
}: NavbarProps) {
  const { theme } = useTheme()
  const { isAuthenticated, logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  const logoSrc = theme === "dark" ? "/images/mm_light.png" : "/images/mm_dark.png"

  return (
    <header className=" mm-topbar-surface fixed left-0 right-0 top-0 z-50 h-15 px-6 py-4">
      <div className="flex items-center gap-4">
        {showLogo && (
          <Link to="/" className="flex items-center gap-2">
            <img
              src={logoSrc}
              alt="Meeting Minds"
              className="h-8 w-auto object-contain"
            />
          </Link>
        )}
      </div>

      {!isAuthenticated && showAuthButtons ? (
        <nav className="hidden items-center gap-6 text-sm text-black dark:text-white lg:flex">
          <a href="#services" className="transition-colors hover:text-primary">Services</a>
          <a href="#comparison" className="transition-colors hover:text-primary">Overview</a>
          <a href="#about" className="transition-colors hover:text-primary">About</a>
          <a href="#footer" className="transition-colors hover:text-primary">Contact</a>
        </nav>
      ) : null}

      <div className="flex items-center gap-4">
        <ThemeToggle />

        {isAuthenticated && user ? (
          <UserMenu
            user={user}
            profileHref={user.role === "admin" ? "/admin/profile" : "/employee/profile"}
            dashboardHref={user.role === "admin" ? "/admin" : "/employee"}
            onLogout={handleLogout}
          />
        ) : (
          showAuthButtons && (
            <div className="flex items-center gap-3">
              <Button variant="outline" className="transition-all duration-200 hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-sm hover:scale-[1.02] active:scale-100" size="sm" asChild>
                <Link to="/signup" className="whitespace-nowrap">Get Started</Link>
              </Button>
              {/* <Button size="sm" className="rounded-lg px-5" asChild>
                <Link to="/signup" className="whitespace-nowrap">Get Started</Link>
              </Button> */}
            </div>
          )
        )}
      </div>
    </header>
  )
}
