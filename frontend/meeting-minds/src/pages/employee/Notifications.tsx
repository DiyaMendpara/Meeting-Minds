import { Bell, CheckCircle, Mail, Clock, ShieldAlert, UserPlus, Info } from "lucide-react"
import { useNotifications } from "@/hooks/useNotifications"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const getIcon = (type: string) => {
  switch (type) {
    case 'assignment': return <UserPlus className="size-5 text-blue-500" />;
    case 'overdue': return <ShieldAlert className="size-5 text-red-500" />;
    case 'reminder': return <Clock className="size-5 text-amber-500" />;
    case 'invite': return <Mail className="size-5 text-purple-500" />;
    default: return <Info className="size-5 text-slate-500" />;
  }
};

const relativeTime = (value: string) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / (1000 * 60));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function Notifications() {
  const { notifications, markAsRead, markAllRead, isLoading } = useNotifications();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Notifications</h2>
          <p className="text-muted-foreground">Stay updated with your latest task assignments and system alerts.</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => markAllRead()}
          disabled={notifications.every(n => n.isRead)}
        >
          <CheckCircle className="size-4 mr-2" />
          Mark all read
        </Button>
      </div>

      <div className="rounded-2xl border overflow-hidden shadow-sm">
        <div className="bg-muted/50 border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Activity Feed</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Your latest automated updates and system alerts.</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-xl border-2"
            onClick={() => markAllRead()}
            disabled={notifications.every(n => n.isRead)}
          >
            <CheckCircle className="size-4 mr-2" />
            Mark all read
          </Button>
        </div>

        <div className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 animate-pulse">
              <div className="size-12 bg-muted rounded-full mb-4" />
              <div className="h-4 w-40 bg-muted rounded" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-muted-foreground text-center">
              <div className="size-20 bg-muted/30 rounded-full flex items-center justify-center mb-4">
                <Bell className="size-10 opacity-20" />
              </div>
              <p className="text-lg font-medium">All caught up!</p>
              <p className="text-sm">You don't have any notifications at the moment.</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={cn(
                    "group relative flex items-start gap-4 p-6 transition-all duration-300 cursor-pointer mm-row-hover",
                    !n.isRead 
                      ? "bg-primary/[0.02]" 
                      : "opacity-75 grayscale-[0.5]"
                  )}
                  onClick={() => !n.isRead && markAsRead(n.id)}
                >
                  <div className={cn(
                    "flex-shrink-0 size-12 rounded-2xl flex items-center justify-center shadow-sm border-2 transition-transform group-hover:scale-110",
                    !n.isRead ? "bg-white border-primary/20 dark:bg-slate-800" : "bg-muted border-transparent"
                  )}>
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className={cn("text-sm truncate", !n.isRead ? "font-bold text-slate-900 dark:text-white" : "font-medium text-slate-500")}>
                        {n.subject}
                      </h3>
                      <span className="text-[10px] font-bold text-muted-foreground whitespace-nowrap uppercase tracking-widest opacity-60">
                        {relativeTime(n.sentAt)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                      {n.body}
                    </p>
                  </div>
                  {!n.isRead && (
                    <div className="absolute top-6 right-4">
                      <span className="flex size-2 rounded-full bg-primary" />
                      <span className="absolute inset-0 flex size-2 rounded-full bg-primary animate-ping" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

