"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, Assignment, Submission, Group, Announcement, Message, Notification } from "./types"

interface AuthContextType {
  currentUser: User | null
  users: User[]
  groups: Group[]
  assignments: Assignment[]
  submissions: Submission[]
  announcements: Announcement[]
  messages: Message[]
  notifications: Notification[]
  login: (email: string, password: string) => boolean
  logout: () => void
  register: (email: string, password: string, name: string) => boolean
  createUser: (email: string, password: string, name: string, role: "admin" | "user") => boolean
  updateUser: (id: string, updates: Partial<User>) => boolean
  deleteUser: (id: string) => boolean
  deleteGroup: (id: string) => void
  createGroup: (name: string, description: string) => Group
  joinGroup: (code: string) => boolean
  getMyGroups: () => Group[]
  getGroupsITeach: () => Group[]
  getGroupsIAmStudentIn: () => Group[]
  createAssignment: (assignment: Omit<Assignment, "id" | "createdAt" | "updatedAt">) => void
  updateAssignment: (id: string, updates: Partial<Assignment>) => void
  createSubmission: (submission: Omit<Submission, "id" | "submittedAt" | "updatedAt">) => void
  updateSubmission: (id: string, updates: Partial<Submission>) => void
  gradeSubmission: (id: string, grade: number, feedback?: string) => void
  createAnnouncement: (announcement: Omit<Announcement, "id" | "createdAt">) => void
  getGroupAnnouncements: (groupId: string) => Announcement[]
  deleteAnnouncement: (id: string) => void
  sendMessage: (recipientId: string, content: string, groupId?: string) => void
  getMessages: (withUserId: string) => Message[]
  markMessageAsRead: (id: string) => void
  getNotifications: () => Notification[]
  addNotification: (notification: Omit<Notification, "id" | "createdAt">) => void
  markNotificationAsRead: (id: string) => void
  clearNotifications: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEYS = {
  USERS: "classroom_users",
  GROUPS: "classroom_groups",
  ASSIGNMENTS: "classroom_assignments",
  SUBMISSIONS: "classroom_submissions",
  CURRENT_USER: "classroom_current_user",
  ANNOUNCEMENTS: "classroom_announcements",
  MESSAGES: "classroom_messages",
  NOTIFICATIONS: "classroom_notifications",
}

function generateGroupCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS)
    const storedGroups = localStorage.getItem(STORAGE_KEYS.GROUPS)
    const storedAssignments = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS)
    const storedSubmissions = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS)
    const storedCurrentUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
    const storedAnnouncements = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)
    const storedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES)
    const storedNotifications = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)

    if (storedUsers) {
      setUsers(JSON.parse(storedUsers))
    } else {
      // Create default admin account
      const defaultAdmin: User = {
        id: "admin-1",
        email: "admin@school.com",
        password: "admin123",
        name: "Admin",
        role: "admin",
        createdAt: new Date().toISOString(),
      }
      setUsers([defaultAdmin])
    }

    if (storedGroups) setGroups(JSON.parse(storedGroups))
    if (storedAssignments) setAssignments(JSON.parse(storedAssignments))
    if (storedSubmissions) setSubmissions(JSON.parse(storedSubmissions))
    if (storedCurrentUser) setCurrentUser(JSON.parse(storedCurrentUser))
    if (storedAnnouncements) setAnnouncements(JSON.parse(storedAnnouncements))
    if (storedMessages) setMessages(JSON.parse(storedMessages))
    if (storedNotifications) setNotifications(JSON.parse(storedNotifications))
  }, [])

  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
    }
  }, [users])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups))
  }, [groups])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments))
  }, [assignments])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions))
  }, [submissions])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(announcements))
  }, [announcements])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications))
  }, [notifications])

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser))
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
    }
  }, [currentUser])

  const login = (email: string, password: string): boolean => {
    const user = users.find((u) => u.email === email && u.password === password)
    if (user) {
      setCurrentUser(user)
      return true
    }
    return false
  }

  const logout = () => {
    setCurrentUser(null)
  }

  const register = (email: string, password: string, name: string): boolean => {
    if (users.some((u) => u.email === email)) {
      return false
    }

    const newUser: User = {
      id: Date.now().toString(),
      email,
      password,
      name,
      role: "user",
      createdAt: new Date().toISOString(),
    }
    setUsers((prev) => [...prev, newUser])
    setCurrentUser(newUser)
    return true
  }

  const createUser = (email: string, password: string, name: string, role: "admin" | "user"): boolean => {
    if (users.some((u) => u.email === email)) {
      return false
    }

    const newUser: User = {
      id: Date.now().toString(),
      email,
      password,
      name,
      role,
      createdAt: new Date().toISOString(),
    }
    setUsers((prev) => [...prev, newUser])
    return true
  }

  const updateUser = (id: string, updates: Partial<User>): boolean => {
    // Check if email is being changed and if it already exists
    if (updates.email && users.some((u) => u.email === updates.email && u.id !== id)) {
      return false
    }

    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)))
    // Ensure currentUser is updated immediately when image is uploaded
    if (currentUser?.id === id) {
      const updatedUser = { ...currentUser, ...updates }
      setCurrentUser(updatedUser)
    }
    return true
  }

  const deleteUser = (id: string): boolean => {
    // Prevent deleting the current user or admin accounts
    if (currentUser?.id === id) {
      return false
    }

    setUsers((prev) => prev.filter((u) => u.id !== id))

    // Clean up related data
    setGroups((prev) =>
      prev.map((g) => ({
        ...g,
        members: g.members.filter((memberId) => memberId !== id),
      })),
    )
    setSubmissions((prev) => prev.filter((s) => s.studentId !== id))

    return true
  }

  const deleteGroup = (id: string): void => {
    setGroups((prev) => prev.filter((g) => g.id !== id))
    // Clean up related assignments and submissions
    const assignmentIds = assignments.filter((a) => a.groupId === id).map((a) => a.id)
    setAssignments((prev) => prev.filter((a) => a.groupId !== id))
    setSubmissions((prev) => prev.filter((s) => !assignmentIds.includes(s.assignmentId)))
  }

  const createGroup = (name: string, description: string): Group => {
    if (!currentUser) throw new Error("Must be logged in to create a group")

    const newGroup: Group = {
      id: Date.now().toString(),
      name,
      description,
      code: generateGroupCode(),
      createdBy: currentUser.id,
      members: [],
      createdAt: new Date().toISOString(),
    }
    setGroups((prev) => [...prev, newGroup])
    return newGroup
  }

  const joinGroup = (code: string): boolean => {
    if (!currentUser) return false

    const group = groups.find((g) => g.code === code.toUpperCase())
    if (!group) return false

    // Check if already a member or creator
    if (group.createdBy === currentUser.id || group.members.includes(currentUser.id)) {
      return false
    }

    setGroups((prev) => prev.map((g) => (g.id === group.id ? { ...g, members: [...g.members, currentUser.id] } : g)))
    return true
  }

  const getMyGroups = (): Group[] => {
    if (!currentUser) return []
    return groups.filter((g) => g.createdBy === currentUser.id || g.members.includes(currentUser.id))
  }

  const getGroupsITeach = (): Group[] => {
    if (!currentUser) return []
    return groups.filter((g) => g.createdBy === currentUser.id)
  }

  const getGroupsIAmStudentIn = (): Group[] => {
    if (!currentUser) return []
    return groups.filter((g) => g.members.includes(currentUser.id))
  }

  const createAssignment = (assignment: Omit<Assignment, "id" | "createdAt" | "updatedAt">) => {
    const newAssignment: Assignment = {
      ...assignment,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setAssignments((prev) => [...prev, newAssignment])
  }

  const updateAssignment = (id: string, updates: Partial<Assignment>) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a)),
    )
  }

  const createSubmission = (submission: Omit<Submission, "id" | "submittedAt" | "updatedAt">) => {
    const newSubmission: Submission = {
      ...submission,
      id: Date.now().toString(),
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setSubmissions((prev) => [...prev, newSubmission])

    // Notify teacher of new submission
    const assignment = assignments.find((a) => a.id === submission.assignmentId)
    if (assignment) {
      const student = users.find((u) => u.id === submission.studentId)
      addNotification({
        userId: assignment.teacherId,
        type: "submission",
        title: "New Submission",
        message: `${student?.name || "Student"} submitted: ${assignment.title}`,
        relatedId: newSubmission.id,
        read: false,
      })
    }
  }

  const updateSubmission = (id: string, updates: Partial<Submission>) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s)),
    )
  }

  const gradeSubmission = (id: string, grade: number, feedback?: string) => {
    const submission = submissions.find((s) => s.id === id)
    if (submission) {
      addNotification({
        userId: submission.studentId,
        type: "grade",
        title: "Assignment Graded",
        message: `Your submission has been graded: ${grade}%`,
        relatedId: id,
        read: false,
      })
    }

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              grade,
              feedback,
              gradedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : s,
      ),
    )
  }

  const createAnnouncement = (announcement: Omit<Announcement, "id" | "createdAt">) => {
    const newAnnouncement: Announcement = {
      ...announcement,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    setAnnouncements((prev) => [...prev, newAnnouncement])

    // Notify all students in the group
    const group = groups.find((g) => g.id === announcement.groupId)
    if (group) {
      group.members.forEach((memberId) => {
        if (memberId !== announcement.teacherId) {
          addNotification({
            userId: memberId,
            type: "announcement",
            title: "New Announcement",
            message: `${users.find((u) => u.id === announcement.teacherId)?.name || "Teacher"} posted: ${announcement.title}`,
            relatedId: newAnnouncement.id,
            read: false,
          })
        }
      })
    }
  }

  const getGroupAnnouncements = (groupId: string) => {
    return announcements
      .filter((a) => a.groupId === groupId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id))
  }

  const sendMessage = (recipientId: string, content: string, groupId?: string) => {
    if (!currentUser) return

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      recipientId,
      groupId,
      content,
      createdAt: new Date().toISOString(),
      read: false,
    }
    setMessages((prev) => [...prev, newMessage])

    // Add notification for message
    addNotification({
      userId: recipientId,
      type: "message",
      title: "New Message",
      message: `${currentUser.name} sent you a message`,
      relatedId: newMessage.id,
      read: false,
    })
  }

  const getMessages = (withUserId: string) => {
    if (!currentUser) return []

    return messages
      .filter(
        (m) =>
          (m.senderId === currentUser.id && m.recipientId === withUserId) ||
          (m.senderId === withUserId && m.recipientId === currentUser.id),
      )
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }

  const markMessageAsRead = (id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)))
  }

  const getNotifications = () => {
    if (!currentUser) return []
    return notifications
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  const addNotification = (notification: Omit<Notification, "id" | "createdAt">) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString() + Math.random(),
      createdAt: new Date().toISOString(),
    }
    setNotifications((prev) => [...prev, newNotification])
  }

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const clearNotifications = () => {
    if (!currentUser) return
    setNotifications((prev) => prev.filter((n) => n.userId !== currentUser.id))
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        groups,
        assignments,
        submissions,
        announcements,
        messages,
        notifications,
        login,
        logout,
        register,
        createUser,
        updateUser,
        deleteUser,
        deleteGroup,
        createGroup,
        joinGroup,
        getMyGroups,
        getGroupsITeach,
        getGroupsIAmStudentIn,
        createAssignment,
        updateAssignment,
        createSubmission,
        updateSubmission,
        gradeSubmission,
        createAnnouncement,
        getGroupAnnouncements,
        deleteAnnouncement,
        sendMessage,
        getMessages,
        markMessageAsRead,
        getNotifications,
        addNotification,
        markNotificationAsRead,
        clearNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
