import { NavLink, useMatch } from "react-router-dom"
import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar"

type NavSidebarLinkProps = {
  to: string
  end?: boolean
  icon?: React.ElementType
  label: string
}

export function NavSidebarLink({ to, end = false, icon: Icon, label }: NavSidebarLinkProps) {
  const isActive = !!useMatch({ path: to, end })
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarMenuButton asChild isActive={isActive}>
      <NavLink
        className={({ isActive }) => 
          `min-w-0 flex items-center gap-2 w-full px-2 py-1 transition-colors ${
            isActive 
              ? "font-bold text-black dark:text-white" 
              : "text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white"
          }`
        }
        to={to}
        end={end}
        onClick={() => {
          if (isMobile) {
            setOpenMobile(false)
          }
        }}
      >
        {Icon ? <Icon className={`size-4 ${isActive ? "text-current" : ""}`} /> : null}
        <span className="min-w-0 truncate">{label}</span>
      </NavLink>
    </SidebarMenuButton>
  )
}
