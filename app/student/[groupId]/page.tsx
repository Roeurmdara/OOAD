"use client";

import type React from "react";
import { ProfileDropdown } from "@/components/profile-dropdown";
import { LanguageSwitcher } from "@/components/language-switcher";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Send,
  ArrowLeft,
  Paperclip,
  X,
  Download,
  MessageSquare,
  Megaphone,
} from "lucide-react";
import type { Assignment, FileAttachment } from "@/lib/types";

export default function StudentGroupPage() {
  const params = useParams();
  const groupId = params.groupId as string;
  const {
    currentUser,
    groups,
    assignments,
    submissions,
    users,
    createSubmission,
    updateSubmission,
  } = useAuth();
  const router = useRouter();
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);
  const [submissionContent, setSubmissionContent] = useState("");
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<
    Array<{ id: string; content: string; date: string }>
  >([]);
  const [messages, setMessages] = useState<
    Array<{
      id: string;
      from: string;
      to: string;
      content: string;
      date: string;
    }>
  >([]);
  const [messageContent, setMessageContent] = useState("");

  if (!currentUser) {
    router.push("/");
    return null;
  }

  const group = groups.find((g) => g.id === groupId);

  if (!group || !group.members.includes(currentUser.id)) {
    router.push("/home");
    return null;
  }

  const groupAssignments = assignments.filter((a) => a.groupId === groupId);
  const mySubmissions = submissions.filter(
    (s) =>
      s.studentId === currentUser.id &&
      groupAssignments.some((a) => a.id === s.assignmentId)
  );

  const getSubmissionForAssignment = (assignmentId: string) => {
    return mySubmissions.find((s) => s.assignmentId === assignmentId);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: FileAttachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // Limit file size to 5MB
      if (file.size > 5 * 1024 * 1024) {
        alert(`File ${file.name} is too large. Maximum size is 5MB.`);
        continue;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        newAttachments.push({
          name: file.name,
          size: file.size,
          type: file.type,
          data: base64,
        });

        if (newAttachments.length === Math.min(files.length, 3)) {
          setAttachments((prev) => [...prev, ...newAttachments].slice(0, 3));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleOpenDialog = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    const existingSubmission = getSubmissionForAssignment(assignment.id);
    setSubmissionContent(existingSubmission?.content || "");
    setAttachments(existingSubmission?.attachments || []);
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!selectedAssignment || !submissionContent.trim()) return;

    const existingSubmission = getSubmissionForAssignment(
      selectedAssignment.id
    );

    if (existingSubmission) {
      await updateSubmission(existingSubmission.id, {
        content: submissionContent,
        attachments,
      });
    } else {
      await createSubmission({
        assignmentId: selectedAssignment.id,
        studentId: currentUser.id,
        content: submissionContent,
        attachments,
      });
    }

    setIsDialogOpen(false);
    setSelectedAssignment(null);
    setSubmissionContent("");
    setAttachments([]);
  };

  const handleSendMessage = (teacherId: string) => {
    if (!messageContent.trim()) return;
    setMessages([
      ...messages,
      {
        id: Date.now().toString(),
        from: currentUser.id,
        to: teacherId,
        content: messageContent,
        date: new Date().toLocaleTimeString(),
      },
    ]);
    setMessageContent("");
  };

  const getTeacherName = (teacherId: string) => {
    const teacher = users.find((u) => u.id === teacherId);
    return teacher?.name || "Unknown Teacher";
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  const downloadFile = (attachment: FileAttachment) => {
    const link = document.createElement("a");
    link.href = attachment.data;
    link.download = attachment.name;
    link.click();
  };

  const submittedCount = mySubmissions.length;
  const gradedCount = mySubmissions.filter((s) => s.grade !== undefined).length;
  const pendingCount = groupAssignments.length - submittedCount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={() => router.push("/home")}
              className="flex-1 justify-start"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Groups
            </Button>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ProfileDropdown />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold">{group.name}</h1>
            <p className="text-sm text-muted-foreground">{group.description}</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">My Assignments</h2>
          <p className="text-muted-foreground mt-2">
            View and submit your coursework
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Assignments
              </CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {groupAssignments.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Available assignments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Submitted</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{submittedCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {gradedCount} graded
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Not yet submitted
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {groupAssignments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  No assignments available yet
                </p>
              </CardContent>
            </Card>
          ) : (
            groupAssignments.map((assignment) => {
              const submission = getSubmissionForAssignment(assignment.id);
              const overdue = isOverdue(assignment.dueDate);
              const hasSubmission = !!submission;
              const isGraded = submission?.grade !== undefined;

              return (
                <Card
                  key={assignment.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-xl">
                          {assignment.title}
                        </CardTitle>
                        <CardDescription className="mt-2 text-balance">
                          {assignment.description}
                        </CardDescription>
                        {assignment.attachments &&
                          assignment.attachments.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {assignment.attachments.map((file, idx) => (
                                <Button
                                  key={idx}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => downloadFile(file)}
                                  className="text-xs"
                                >
                                  <Paperclip className="w-3 h-3 mr-1" />
                                  {file.name}
                                </Button>
                              ))}
                            </div>
                          )}
                      </div>
                      <div className="flex flex-col gap-2">
                        {hasSubmission ? (
                          isGraded ? (
                            <Badge className="bg-accent text-accent-foreground">
                              Graded
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Submitted</Badge>
                          )
                        ) : overdue ? (
                          <Badge variant="destructive">Overdue</Badge>
                        ) : (
                          <Badge variant="outline">Not Submitted</Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Due:{" "}
                          {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        <span>By: {getTeacherName(assignment.teacherId)}</span>
                      </div>
                    </div>

                    {isGraded && submission && (
                      <div className="mb-4 p-4 rounded-lg bg-accent/10 border border-accent/20">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Grade</span>
                          <span className="text-2xl font-bold text-accent">
                            {submission.grade}%
                          </span>
                        </div>
                        {submission.feedback && (
                          <div className="mt-3 pt-3 border-t border-accent/20">
                            <p className="text-sm font-medium mb-1">
                              Feedback:
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {submission.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    <Button
                      onClick={() => handleOpenDialog(assignment)}
                      className="w-full sm:w-auto"
                    >
                      {hasSubmission ? (
                        <>
                          <FileText className="w-4 h-4 mr-2" />
                          View & Resubmit
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Submit Assignment
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="w-5 h-5" />
                Class Announcements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {announcements.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No announcements yet
                  </p>
                ) : (
                  announcements.map((announcement) => (
                    <div
                      key={announcement.id}
                      className="p-3 bg-muted rounded-lg border-l-4 border-l-accent"
                    >
                      <p className="text-sm">{announcement.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {announcement.date}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Teacher Message
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 h-96">
              <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-muted rounded-lg">
                {messages.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No messages yet
                  </p>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.from === currentUser.id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-xs p-3 rounded-lg text-sm ${
                          message.from === currentUser.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-background"
                        }`}
                      >
                        {message.content}
                        <p className="text-xs opacity-70 mt-1">
                          {message.date}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Send a message..."
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage(groupAssignments[0]?.teacherId || "");
                    }
                  }}
                />
                <Button
                  size="icon"
                  onClick={() =>
                    handleSendMessage(groupAssignments[0]?.teacherId || "")
                  }
                  disabled={!groupAssignments[0]}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedAssignment?.title}</DialogTitle>
            <DialogDescription className="text-balance">
              {selectedAssignment?.description}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedAssignment?.attachments &&
              selectedAssignment.attachments.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Assignment Files:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedAssignment.attachments.map((file, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        size="sm"
                        onClick={() => downloadFile(file)}
                        className="text-xs"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        {file.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            <div>
              <Label
                htmlFor="submission"
                className="text-sm font-medium mb-2 block"
              >
                Your Submission
              </Label>
              <Textarea
                id="submission"
                placeholder="Enter your assignment submission here..."
                value={submissionContent}
                onChange={(e) => setSubmissionContent(e.target.value)}
                rows={10}
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="student-files">
                Attachments (Optional, max 3 files, 5MB each)
              </Label>
              <Input
                id="student-files"
                type="file"
                multiple
                onChange={handleFileChange}
                accept="*/*"
                disabled={attachments.length >= 3}
              />
              {attachments.length > 0 && (
                <div className="space-y-2 mt-2">
                  {attachments.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 bg-muted rounded"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <Paperclip className="w-4 h-4" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-muted-foreground">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(idx)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!submissionContent.trim()}
              >
                <Send className="w-4 h-4 mr-2" />
                {getSubmissionForAssignment(selectedAssignment?.id || "")
                  ? "Resubmit"
                  : "Submit"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
