import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { LogOut, UserCircle2, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { User } from "@/api/services/auth.service"

interface UserMenuProps {
  user: User
  profileHref: string
  dashboardHref?: string
  onLogout: () => void
}

export default function UserMenu({ user, profileHref, dashboardHref, onLogout }: UserMenuProps) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "!text-black dark:!text-white hover:!bg-primary hover:!text-white dark:hover:!bg-sky-400 dark:hover:!text-black transition-all duration-200 rounded-full"
          )}
        >
          <UserCircle2 className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-[220px] rounded-2xl border-border/80 p-2 shadow-2xl backdrop-blur-xl bg-card/95"
      >
        <div className="px-2 py-2">
          <p className="text-sm font-semibold">{user.name}</p>
        </div>
        <DropdownMenuSeparator />
        {dashboardHref ? (
          <DropdownMenuItem onClick={() => navigate(dashboardHref!)} className="cursor-pointer rounded-xl hover:!bg-primary hover:!text-white dark:hover:!bg-sky-400 dark:hover:!text-black focus:!bg-primary focus:!text-white dark:focus:!bg-sky-400 dark:focus:!text-black group">
            <LayoutGrid className="size-4 text-black dark:text-white group-hover:!text-white dark:group-hover:!text-black" />
            Dashboard
          </DropdownMenuItem>
        ) : null}
      <DropdownMenuItem asChild className="cursor-pointer rounded-xl hover:!bg-primary hover:!text-white dark:hover:!bg-sky-400 dark:hover:!text-black focus:!bg-primary focus:!text-white dark:focus:!bg-sky-400 dark:focus:!text-black group">
        <Link to={profileHref}>
          <UserCircle2 className="size-4 text-black dark:text-white group-hover:!text-white dark:group-hover:!text-black" />
          Profile
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={onLogout}
        className="cursor-pointer rounded-xl text-destructive focus:text-destructive hover:!bg-destructive hover:!text-white focus:!bg-destructive focus:!text-white group"
      >
        <LogOut className="size-4 group-hover:!text-white" />
        Sign out
      </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
