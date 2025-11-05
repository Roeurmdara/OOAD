"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Bell, Check } from "lucide-react"
import { useState } from "react"

export function NotificationsPanel() {
  const { getNotifications, markNotificationAsRead, clearNotifications } = useAuth()
  const [open, setOpen] = useState(false)
  const notifications = getNotifications()
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="relative">
      <Button variant="outline" size="icon" onClick={() => setOpen(!open)} className="relative">
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-destructive rounded-full" />}
      </Button>

      {open && (
        <Card className="absolute right-0 top-12 w-80 max-h-96 overflow-y-auto shadow-lg z-50">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            {notifications.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearNotifications} className="text-xs">
                Clear All
              </Button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No notifications</div>
          ) : (
            <div className="space-y-2 p-2">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-lg border cursor-pointer hover:bg-muted transition-colors ${
                    notif.read ? "bg-background" : "bg-primary/5"
                  }`}
                  onClick={() => markNotificationAsRead(notif.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{notif.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {!notif.read && <Check className="w-4 h-4 text-primary flex-shrink-0 mt-1" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
