"use client";

import type React from "react";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ProfileDropdown } from "@/components/profile-dropdown";
import { useEffect } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Edit,
  FileText,
  Plus,
  Users,
  ArrowLeft,
  Paperclip,
  X,
  Download,
  MessageSquare,
  Megaphone,
} from "lucide-react";
import type { Assignment, Submission, FileAttachment } from "@/lib/types";

export default function TeacherGroupPage() {
  const params = useParams();
  const groupId = params.groupId as string;
  const {
    currentUser,
    groups,
    assignments,
    submissions,
    users,
    createAssignment,
    updateAssignment,
    gradeSubmission,
  } = useAuth();
  const router = useRouter();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isGradeDialogOpen, setIsGradeDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);
  const [selectedSubmission, setSelectedSubmission] =
    useState<Submission | null>(null);

  // Create assignment form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);

  // Grade form state
  const [grade, setGrade] = useState("");
  const [feedback, setFeedback] = useState("");

  // State management for announcements and messages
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
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [messageContent, setMessageContent] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");

  useEffect(() => {
    if (!currentUser) {
      router.push("/");
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return <div>Redirecting...</div>;
  }

  const group = groups.find((g) => g.id === groupId);

  if (!group || group.createdBy !== currentUser.id) {
    router.push("/home");
    return null;
  }

  const groupAssignments = assignments.filter((a) => a.groupId === groupId);
  const allSubmissions = submissions.filter((s) =>
    groupAssignments.some((a) => a.id === s.assignmentId)
  );
  const gradedSubmissions = allSubmissions.filter((s) => s.grade !== undefined);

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

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !dueDate) return;

    await createAssignment({
      groupId,
      title,
      description,
      dueDate,
      teacherId: currentUser.id,
      attachments,
    });

    setTitle("");
    setDescription("");
    setDueDate("");
    setAttachments([]);
    setIsCreateDialogOpen(false);
  };

  const handleEditAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment || !title || !description || !dueDate) return;

    await updateAssignment(selectedAssignment.id, {
      title,
      description,
      dueDate,
      attachments,
    });

    setIsEditDialogOpen(false);
    setSelectedAssignment(null);
    setTitle("");
    setDescription("");
    setDueDate("");
    setAttachments([]);
  };

  const handleOpenEdit = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setTitle(assignment.title);
    setDescription(assignment.description);
    setDueDate(assignment.dueDate.split("T")[0]);
    setAttachments(assignment.attachments || []);
    setIsEditDialogOpen(true);
  };

  const handleOpenGrade = (submission: Submission) => {
    setSelectedSubmission(submission);
    setGrade(submission.grade?.toString() || "");
    setFeedback(submission.feedback || "");
    setIsGradeDialogOpen(true);
  };

  const handleGradeSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission || !grade) return;

    const gradeNum = Number.parseFloat(grade);
    if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > 100) return;

    await gradeSubmission(selectedSubmission.id, gradeNum, feedback);
    setIsGradeDialogOpen(false);
    setSelectedSubmission(null);
    setGrade("");
    setFeedback("");
  };

  const handleAddAnnouncement = () => {
    if (!announcementContent.trim()) return;
    setAnnouncements([
      ...announcements,
      {
        id: Date.now().toString(),
        content: announcementContent,
        date: new Date().toLocaleDateString(),
      },
    ]);
    setAnnouncementContent("");
  };

  const handleSendMessage = (studentId: string) => {
    if (!messageContent.trim()) return;
    setMessages([
      ...messages,
      {
        id: Date.now().toString(),
        from: currentUser.id,
        to: studentId,
        content: messageContent,
        date: new Date().toLocaleTimeString(),
      },
    ]);
    setMessageContent("");
  };

  const getStudentName = (studentId: string) => {
    const student = users.find((u) => u.id === studentId);
    return student?.name || "Unknown Student";
  };

  const getSubmissionsForAssignment = (assignmentId: string) => {
    return submissions.filter((s) => s.assignmentId === assignmentId);
  };

  const downloadFile = (attachment: FileAttachment) => {
    const link = document.createElement("a");
    link.href = attachment.data;
    link.download = attachment.name;
    link.click();
  };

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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Assignments</h2>
            <p className="text-muted-foreground mt-2">
              Manage assignments and grade submissions
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Assignment
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assignments</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {groupAssignments.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Total assignments posted
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Submissions</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allSubmissions.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Student submissions received
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Graded</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {gradedSubmissions.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Submissions graded
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="assignments" className="space-y-4">
          <TabsList>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          <TabsContent value="assignments" className="space-y-4">
            {groupAssignments.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">
                    No assignments created yet
                  </p>
                  <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Assignment
                  </Button>
                </CardContent>
              </Card>
            ) : (
              groupAssignments.map((assignment) => {
                const assignmentSubmissions = getSubmissionsForAssignment(
                  assignment.id
                );
                const gradedCount = assignmentSubmissions.filter(
                  (s) => s.grade !== undefined
                ).length;

                return (
                  <Card key={assignment.id}>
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEdit(assignment)}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Due:{" "}
                            {new Date(assignment.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>
                            {assignmentSubmissions.length} submissions (
                            {gradedCount} graded)
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>

          <TabsContent value="submissions" className="space-y-4">
            {allSubmissions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    No submissions received yet
                  </p>
                </CardContent>
              </Card>
            ) : (
              allSubmissions.map((submission) => {
                const assignment = assignments.find(
                  (a) => a.id === submission.assignmentId
                );
                const isGraded = submission.grade !== undefined;

                return (
                  <Card key={submission.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <CardTitle className="text-lg">
                              {assignment?.title}
                            </CardTitle>
                            {isGraded ? (
                              <Badge className="bg-accent text-accent-foreground">
                                Graded
                              </Badge>
                            ) : (
                              <Badge variant="outline">Pending</Badge>
                            )}
                          </div>
                          <CardDescription>
                            By: {getStudentName(submission.studentId)}
                          </CardDescription>
                        </div>
                        <Button
                          variant={isGraded ? "outline" : "default"}
                          size="sm"
                          onClick={() => handleOpenGrade(submission)}
                        >
                          {isGraded ? "Update Grade" : "Grade"}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium mb-1">
                            Submission:
                          </p>
                          <div className="bg-muted p-4 rounded-lg text-sm max-h-48 overflow-y-auto">
                            {submission.content}
                          </div>
                        </div>
                        {submission.attachments &&
                          submission.attachments.length > 0 && (
                            <div>
                              <p className="text-sm font-medium mb-2">
                                Attachments:
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {submission.attachments.map((file, idx) => (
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
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>
                              Submitted:{" "}
                              {new Date(
                                submission.submittedAt
                              ).toLocaleDateString()}
                            </span>
                          </div>
                          {isGraded && (
                            <div className="flex items-center gap-1 text-accent font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Grade: {submission.grade}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>

          <TabsContent value="members" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Group Members</CardTitle>
                <CardDescription>
                  {group.members.length} students in this group
                </CardDescription>
              </CardHeader>
              <CardContent>
                {group.members.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No students have joined yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {group.members.map((memberId) => {
                      const member = users.find((u) => u.id === memberId);
                      return (
                        <div
                          key={memberId}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted"
                        >
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              {member?.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {member?.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {member?.email}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="announcements" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5" />
                  Post Announcement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Write an announcement for your class..."
                  value={announcementContent}
                  onChange={(e) => setAnnouncementContent(e.target.value)}
                  rows={4}
                />
                <Button onClick={handleAddAnnouncement} className="w-full">
                  <Megaphone className="w-4 h-4 mr-2" />
                  Post Announcement
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {announcements.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No announcements yet
                  </CardContent>
                </Card>
              ) : (
                announcements.map((announcement) => (
                  <Card
                    key={announcement.id}
                    className="border-l-4 border-l-accent"
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          {announcement.content}
                        </CardTitle>
                        <Badge variant="outline">{announcement.date}</Badge>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="messages" className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4 h-[500px]">
              <div className="border rounded-lg overflow-hidden flex flex-col">
                <div className="bg-muted p-4 border-b font-medium">
                  Students
                </div>
                <div className="flex-1 overflow-y-auto">
                  {group.members.length === 0 ? (
                    <div className="p-4 text-sm text-muted-foreground text-center">
                      No students
                    </div>
                  ) : (
                    group.members.map((memberId) => {
                      const member = users.find((u) => u.id === memberId);
                      return (
                        <Button
                          key={memberId}
                          variant={
                            selectedStudent === memberId ? "default" : "ghost"
                          }
                          className="w-full justify-start rounded-none border-b"
                          onClick={() => setSelectedStudent(memberId)}
                        >
                          {member?.name}
                        </Button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="md:col-span-2 border rounded-lg overflow-hidden flex flex-col">
                {selectedStudent ? (
                  <>
                    <div className="bg-muted p-4 border-b font-medium">
                      {users.find((u) => u.id === selectedStudent)?.name}
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {messages
                        .filter(
                          (m) =>
                            (m.from === currentUser.id &&
                              m.to === selectedStudent) ||
                            (m.from === selectedStudent &&
                              m.to === currentUser.id)
                        )
                        .map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${
                              message.from === currentUser.id
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-xs p-3 rounded-lg ${
                                message.from === currentUser.id
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                              <p className="text-xs opacity-70 mt-1">
                                {message.date}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                    <div className="border-t p-4 flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={messageContent}
                        onChange={(e) => setMessageContent(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            handleSendMessage(selectedStudent);
                          }
                        }}
                      />
                      <Button
                        onClick={() => handleSendMessage(selectedStudent)}
                        size="icon"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    Select a student to message
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Create Assignment Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Assignment</DialogTitle>
            <DialogDescription>
              Add a new assignment for your students
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateAssignment} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Assignment Title</Label>
              <Input
                id="title"
                placeholder="e.g., Essay on Climate Change"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Provide detailed instructions for the assignment..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="files">
                Attachments (Optional, max 3 files, 5MB each)
              </Label>
              <Input
                id="files"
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
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                Create Assignment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Assignment Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Assignment</DialogTitle>
            <DialogDescription>Update assignment details</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditAssignment} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Assignment Title</Label>
              <Input
                id="edit-title"
                placeholder="e.g., Essay on Climate Change"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                placeholder="Provide detailed instructions for the assignment..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dueDate">Due Date</Label>
              <Input
                id="edit-dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-files">
                Attachments (Optional, max 3 files, 5MB each)
              </Label>
              <Input
                id="edit-files"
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
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                <Edit className="w-4 h-4 mr-2" />
                Update Assignment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Grade Submission Dialog */}
      <Dialog open={isGradeDialogOpen} onOpenChange={setIsGradeDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Grade Submission</DialogTitle>
            <DialogDescription>
              Student:{" "}
              {selectedSubmission &&
                getStudentName(selectedSubmission.studentId)}
            </DialogDescription>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">Submission:</p>
                <div className="bg-muted p-4 rounded-lg text-sm max-h-48 overflow-y-auto">
                  {selectedSubmission.content}
                </div>
              </div>
              {selectedSubmission.attachments &&
                selectedSubmission.attachments.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Attachments:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedSubmission.attachments.map((file, idx) => (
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
              <form onSubmit={handleGradeSubmission} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="grade">Grade (0-100)</Label>
                  <Input
                    id="grade"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="85"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="feedback">Feedback (Optional)</Label>
                  <Textarea
                    id="feedback"
                    placeholder="Provide feedback for the student..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsGradeDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Submit Grade
                  </Button>
                </div>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
