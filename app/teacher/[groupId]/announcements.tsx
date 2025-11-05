"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Megaphone, Plus, Trash2 } from "lucide-react"

interface AnnouncementsProps {
  groupId: string
}

export function AnnouncementsSection({ groupId }: AnnouncementsProps) {
  const { currentUser, createAnnouncement, getGroupAnnouncements, deleteAnnouncement } = useAuth()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")

  const announcements = getGroupAnnouncements(groupId)

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !content || !currentUser) return

    createAnnouncement({
      groupId,
      teacherId: currentUser.id,
      title,
      content,
    })

    setTitle("")
    setContent("")
    setIsDialogOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Announcements</h3>
        <Button size="sm" onClick={() => setIsDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Post Announcement
        </Button>
      </div>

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
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base">{announcement.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(announcement.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => deleteAnnouncement(announcement.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{announcement.content}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Post Announcement</DialogTitle>
            <DialogDescription>Share important updates with your class</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateAnnouncement} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="announce-title">Title</Label>
              <Input
                id="announce-title"
                placeholder="e.g., Midterm Exam Schedule"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="announce-content">Announcement</Label>
              <Textarea
                id="announce-content"
                placeholder="Write your announcement here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Megaphone className="w-4 h-4 mr-2" />
                Post
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
