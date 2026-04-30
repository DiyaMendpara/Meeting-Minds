import { useState } from 'react';
import { Bell, Mail, Clock, ShieldAlert, UserPlus, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '@/hooks/useNotifications';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const getIcon = (type: string) => {
  switch (type) {
    case 'assignment': return <UserPlus className="size-4 text-blue-500" />;
    case 'overdue': return <ShieldAlert className="size-4 text-red-500" />;
    case 'reminder': return <Clock className="size-4 text-amber-500" />;
    case 'invite': return <Mail className="size-4 text-purple-500" />;
    default: return <Info className="size-4 text-slate-500" />;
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
};

export function NotificationBell() {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);

  const viewAllPath = user?.role === 'admin' ? '/admin/email-logs' : '/employee/notifications';

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative !text-black dark:!text-white hover:!bg-primary hover:!text-white dark:hover:!bg-sky-400 dark:hover:!text-black transition-all duration-200 rounded-full">
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-red-600 rounded-full border-2 border-background animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 p-0 shadow-2xl border-sidebar-border" align="end">
        <DropdownMenuLabel className="p-4 flex items-center justify-between font-bold text-sm">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <button 
              className="text-[10px] font-medium text-primary hover:underline bg-transparent border-none cursor-pointer p-0"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                markAllRead();
              }}
            >
              Mark all read
            </button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="m-0" />
        
        <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Bell className="size-8 mb-2 opacity-20" />
              <p className="text-xs">No notifications yet</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={cn(
                    "flex gap-3 p-4 transition-colors cursor-pointer hover:bg-muted/30 border-b border-sidebar-border/50 last:border-0",
                    !n.isRead && "bg-primary/[0.04]"
                  )}
                  onClick={() => !n.isRead && markAsRead(n.id)}
                >
                  <div className="mt-1 flex-shrink-0">
                    <div className="size-8 rounded-full bg-background border flex items-center justify-center shadow-sm">
                      {getIcon(n.type)}
                    </div>
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <p className={cn("text-xs leading-tight", !n.isRead ? "font-bold" : "text-muted-foreground font-medium")}>
                      {n.subject}
                    </p>
                    <p className="text-[10px] text-muted-foreground line-clamp-2">
                      {n.body}
                    </p>
                    <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mt-1">
                      {relativeTime(n.sentAt)}
                    </p>
                  </div>
                  {!n.isRead && (
                    <div className="mt-1">
                      <div className="size-2 rounded-full bg-primary" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        <DropdownMenuSeparator className="m-0" />
        <div className="p-2 text-center bg-muted/20">
          <Button variant="ghost" size="sm" className="w-full text-[10px] h-auto py-2 font-bold hover:bg-primary hover:text-white transition-all duration-200" asChild onClick={() => setOpen(false)}>
            <Link to={viewAllPath}>View all activity</Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
