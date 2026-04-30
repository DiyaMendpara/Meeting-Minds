import React from "react"
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { NavSidebarLink } from "@/components/common/NavSidebarLink"
import {
  LayoutDashboard,
  Building2,
  Users,
  CalendarPlus,
  CalendarDays,
  Sparkles,
  History,
  ClipboardList,
  BarChart3,
  Mail,
  User,
} from "lucide-react"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import { useAuth } from "@/hooks/useAuth"
import UserMenu from "@/components/common/UserMenu"
import { authService } from "@/api/services/auth.service"
import { PageTransition } from "@/components/common/PageTransition"
import { NotificationBell } from "@/components/common/NotificationBell"

const adminNavItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/organization", icon: Building2, label: "Organization", end: false },
  { to: "/admin/employees", icon: Users, label: "Employees", end: false },
  {
    label: "Meetings & AI",
    children: [
      { to: "/admin/meetings/create", icon: CalendarPlus, label: "Create Meeting" },
      { to: "/admin/ai-task-review", icon: Sparkles, label: "AI Task Review" },
      { to: "/admin/meetings/history", icon: History, label: "Meeting History" },
    ],
  },
  {
    label: "Monitoring",
    children: [
      { to: "/admin/tasks", icon: ClipboardList, label: "Tasks" },
      { to: "/admin/analytics", icon: BarChart3, label: "Analytics" },
      { to: "/admin/calendar", icon: CalendarDays, label: "Calendar" },
      { to: "/admin/email-logs", icon: Mail, label: "Email Logs" },
    ],
  },
  { to: "/admin/profile", icon: User, label: "Profile", end: false },
]

function AdminSidebarContent() {
  return (
    <>
      <SidebarHeader className="flex flex-col items-center justify-center px-4 py-4 group-data-[state=collapsed]:hidden transition-all duration-300">
        <Link to="/admin" className="flex flex-col items-center gap-1">
          <img src="/images/mm_dark.png" alt="Meeting Minds" className="h-10 w-auto dark:hidden" />
          <img src="/images/mm_light.png" alt="Meeting Minds" className="h-10 w-auto hidden dark:block" />
        </Link>
      </SidebarHeader>
      <SidebarContent className="gap-0 pt-2">
        <SidebarGroup>
          <SidebarMenu className="gap-0.5">
            {adminNavItems.flatMap((item) => {
              if ("to" in item) {
                return (
                  <SidebarMenuItem key={item.to}>
                    <NavSidebarLink to={item.to!} end={item.end ?? false} icon={item.icon} label={item.label} />
                  </SidebarMenuItem>
                )
              }
              return item.children?.map((child) => (
                <SidebarMenuItem key={child.to}>
                  <NavSidebarLink to={child.to} icon={child.icon} label={child.label} />
                </SidebarMenuItem>
              )) || []
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </>
  )
}

export default function AdminLayout() {
  const { pathname } = useLocation()
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  React.useEffect(() => {
    if (!user?.email) return

    const syncPresence = (presenceStatus: "online" | "away" | "offline") => {
      authService.updatePresence(user.email, presenceStatus).catch(() => undefined)
    }

    syncPresence("online")
    const interval = window.setInterval(() => syncPresence(document.hidden ? "away" : "online"), 60000)
    const handleVisibility = () => syncPresence(document.hidden ? "away" : "online")
    const handleUnload = () => syncPresence("offline")

    document.addEventListener("visibilitychange", handleVisibility)
    window.addEventListener("beforeunload", handleUnload)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", handleVisibility)
      window.removeEventListener("beforeunload", handleUnload)
      syncPresence("offline")
    }
  }, [user?.email])

  return (
    <SidebarProvider>
      <Sidebar className="border-r mm-sidebar-theme admin-sidebar-theme" collapsible="icon">
        <AdminSidebarContent />
      </Sidebar>
      <SidebarInset className="bg-background app-main-surface">
        <header className="mm-topbar-surface sticky top-0 z-50 h-16 w-full px-6 flex items-center justify-between shadow-sm border-b border-sidebar-border/30">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="!text-black dark:!text-white hover:!bg-primary hover:!text-white dark:hover:!bg-sky-400 dark:hover:!text-black transition-all duration-200 h-10 w-10 rounded-full" />
            <h1 className="text-xl font-bold !text-black dark:!text-white tracking-widest uppercase">
              {user?.organizationName || "TRINARY BITS"}
            </h1>
          </div>
          <div className="flex items-center gap-2 pr-2">
            <NotificationBell />
            <ThemeToggle />
            {user ? (
              <UserMenu
                user={user}
                profileHref="/admin/profile"
                dashboardHref="/admin"
                onLogout={handleLogout}
              />
            ) : null}
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </SidebarInset>

    </SidebarProvider>
  )
}
