import { type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "../common/ThemeToggle"
import { BrainCircuit } from "lucide-react"

type AuthShellProps = {
  children: ReactNode
  className?: string
}

export default function AuthShell({ children, className }: AuthShellProps) {
  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row overflow-hidden bg-white dark:bg-black transition-colors duration-300">
      {/* Left Panel - Brand */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center bg-slate-50 dark:bg-[#0a192f] p-8 relative overflow-hidden border-r border-slate-200 dark:border-white/5">
        <div className="relative z-10 animate-in fade-in zoom-in duration-1000">
          <img 
            src="/images/mm_dark.png" 
            alt="Meeting Minds" 
            className="h-12 w-auto dark:hidden"
          />
          <img 
            src="/images/mm_light.png" 
            alt="Meeting Minds" 
            className="h-12 w-auto hidden dark:block"
          />
        </div>
        
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 dark:opacity-40">
            <div className="absolute top-[10%] left-[10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]" />
            <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
        </div>
      </div>

      {/* Right Panel - Content */}
      <div className="flex flex-1 flex-col items-center justify-center p-4 relative bg-white dark:bg-black">
        {/* Toggle positioned for zero interference */}
        <div className="absolute top-4 right-4">
          <ThemeToggle className="hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10" />
        </div>

        {/* Standardized container: 304px matching Captcha, minimal top padding */}
        <div className={cn("w-full max-w-[304px] animate-in fade-in slide-in-from-right-8 duration-700 pt-0", className)}>
          {children}
        </div>
      </div>
    </div>
  )
}
