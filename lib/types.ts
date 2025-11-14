export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  role?: "admin" | "user" | "teacher" | "student" | string; // Admin can create accounts, user is default
  createdAt: string;
  profileImage?: string; // Base64 encoded profile image
}

export interface Group {
  id: string;
  name: string;
  description: string;
  code: string; // Join code for students
  createdBy: string; // User ID of creator (teacher)
  members: string[]; // User IDs of students
  createdAt: string;
}

export interface FileAttachment {
  name: string;
  size: number;
  type: string;
  data: string; // Base64 encoded file data
}

export interface Assignment {
  id: string;
  groupId: string; // Assignments now belong to groups
  title: string;
  description: string;
  dueDate: string;
  teacherId: string;
  attachments: FileAttachment[]; // Teachers can attach files
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  content: string;
  attachments: FileAttachment[]; // Students can attach files
  submittedAt: string;
  updatedAt: string;
  grade?: number;
  feedback?: string;
  gradedAt?: string;
}

export interface Announcement {
  id: string;
  groupId: string;
  teacherId: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  groupId?: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  type: "announcement" | "submission" | "grade" | "message";
  title: string;
  message: string;
  relatedId?: string;
  read: boolean;
  createdAt: string;
}
