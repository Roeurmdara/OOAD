"use client"

import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Megaphone } from "lucide-react"

interface AnnouncementsProps {
  groupId: string
}

export function AnnouncementsSection({ groupId }: AnnouncementsProps) {
  const { getGroupAnnouncements } = useAuth()
  const announcements = getGroupAnnouncements(groupId)

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Announcements</h3>

      <div className="space-y-3">
        {announcements.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              <Megaphone className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
              No announcements yet
            </CardContent>
          </Card>
        ) : (
          announcements.map((announcement) => (
            <Card key={announcement.id}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{announcement.title}</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(announcement.createdAt).toLocaleDateString()}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{announcement.content}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
