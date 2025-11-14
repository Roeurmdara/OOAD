"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  Announcement,
  Assignment,
  Group,
  Message,
  Notification,
  Submission,
  User,
} from "./types";
import { api, tokenUtils } from "./api";
import {
  mapAssignmentResponse,
  mapGroupResponse,
  mapSubmissionResponse,
  mapUserResponse,
} from "./api-mappers";

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  groups: Group[];
  assignments: Assignment[];
  submissions: Submission[];
  announcements: Announcement[];
  messages: Message[];
  notifications: Notification[];
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  createUser: (
    email: string,
    password: string,
    name: string,
    role?: "admin" | "user" | "teacher" | "student"
  ) => Promise<boolean>;
  updateUser: (id: string, updates: Partial<User>) => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;
  deleteGroup: (id: string) => Promise<boolean>;
  createGroup: (name: string, description: string) => Promise<Group | null>;
  joinGroup: (code: string) => Promise<boolean>;
  getMyGroups: () => Group[];
  getGroupsITeach: () => Group[];
  getGroupsIAmStudentIn: () => Group[];
  createAssignment: (
    assignment: Omit<Assignment, "id" | "createdAt" | "updatedAt">
  ) => Promise<void>;
  updateAssignment: (id: string, updates: Partial<Assignment>) => Promise<void>;
  createSubmission: (
    submission: Omit<Submission, "id" | "submittedAt" | "updatedAt">
  ) => Promise<void>;
  updateSubmission: (id: string, updates: Partial<Submission>) => Promise<void>;
  gradeSubmission: (
    id: string,
    grade: number,
    feedback?: string
  ) => Promise<void>;
  createAnnouncement: (
    announcement: Omit<Announcement, "id" | "createdAt">
  ) => void;
  getGroupAnnouncements: (groupId: string) => Announcement[];
  deleteAnnouncement: (id: string) => void;
  sendMessage: (recipientId: string, content: string, groupId?: string) => void;
  getMessages: (withUserId: string) => Message[];
  markMessageAsRead: (id: string) => void;
  getNotifications: () => Notification[];
  addNotification: (
    notification: Omit<Notification, "id" | "createdAt">
  ) => void;
  markNotificationAsRead: (id: string) => void;
  clearNotifications: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  ANNOUNCEMENTS: "classroom_announcements",
  MESSAGES: "classroom_messages",
  NOTIFICATIONS: "classroom_notifications",
};

const parseName = (name: string) => {
  const [firstName, ...rest] = name.trim().split(" ");
  const safeFirst = firstName || "User";
  const safeLast = rest.join(" ") || safeFirst;
  return { firstName: safeFirst, lastName: safeLast };
};

const callOrNull = async <T,>(fn: () => Promise<T>): Promise<T | null> => {
  try {
    return await fn();
  } catch (error) {
    console.error("API call failed", error);
    return null;
  }
};

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const map = new Map<string, T>();
  items.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedAnnouncements = localStorage.getItem(
      STORAGE_KEYS.ANNOUNCEMENTS
    );
    const storedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    const storedNotifications = localStorage.getItem(
      STORAGE_KEYS.NOTIFICATIONS
    );

    if (storedAnnouncements) setAnnouncements(JSON.parse(storedAnnouncements));
    if (storedMessages) setMessages(JSON.parse(storedMessages));
    if (storedNotifications) setNotifications(JSON.parse(storedNotifications));
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.ANNOUNCEMENTS,
      JSON.stringify(announcements)
    );
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.NOTIFICATIONS,
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const bootstrap = useCallback(async () => {
    const token = tokenUtils.getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const meResponse = await api.users.getCurrentUser();
      const me = mapUserResponse(meResponse.data);
      setCurrentUser(me);

      const [
        usersRes,
        teacherGroupsRes,
        studentGroupsRes,
        teacherAssignmentsRes,
        studentAssignmentsRes,
        mySubmissionsRes,
      ] = await Promise.all([
        callOrNull(() => api.users.getAllUsers()),
        callOrNull(() => api.groups.getTeacherGroups()),
        callOrNull(() => api.groups.getStudentGroups()),
        callOrNull(() => api.assignments.getTeacherAssignments()),
        callOrNull(() => api.assignments.getStudentAssignments()),
        callOrNull(() => api.submissions.getStudentSubmissions()),
      ]);

      if (usersRes) {
        setUsers(usersRes.data.map(mapUserResponse));
      }

      const groupMap = new Map<string, Group>();
      teacherGroupsRes?.data.forEach((group) =>
        groupMap.set(group.id, mapGroupResponse(group))
      );
      studentGroupsRes?.data.forEach((group) =>
        groupMap.set(group.id, mapGroupResponse(group))
      );
      setGroups(Array.from(groupMap.values()));

      const assignmentMap = new Map<string, Assignment>();
      teacherAssignmentsRes?.data.forEach((assignment) =>
        assignmentMap.set(assignment.id, mapAssignmentResponse(assignment))
      );
      studentAssignmentsRes?.data.forEach((assignment) =>
        assignmentMap.set(assignment.id, mapAssignmentResponse(assignment))
      );
      setAssignments(Array.from(assignmentMap.values()));

      const teacherAssignmentIds =
        teacherAssignmentsRes?.data.map((assignment) => assignment.id) ?? [];
      const teacherSubmissionResponses = await Promise.all(
        teacherAssignmentIds.map((assignmentId) =>
          callOrNull(() =>
            api.submissions.getAssignmentSubmissions(assignmentId)
          )
        )
      );

      const submissionPayloads = [
        ...(mySubmissionsRes?.data ?? []),
        ...teacherSubmissionResponses.flatMap(
          (response) => response?.data ?? []
        ),
      ];
      setSubmissions(dedupeById(submissionPayloads.map(mapSubmissionResponse)));
    } catch (error) {
      console.error("Failed to bootstrap auth state", error);
      tokenUtils.clear();
      setCurrentUser(null);
      setUsers([]);
      setGroups([]);
      setAssignments([]);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const response = await api.auth.login({ username: email, password });
        tokenUtils.setToken(response.data.access_token);
        tokenUtils.setRefreshToken(response.data.refresh_token);
        await bootstrap();
        return true;
      } catch (error) {
        console.error("Login failed", error);
        return false;
      }
    },
    [bootstrap]
  );

  const logout = useCallback(async () => {
    tokenUtils.clear();
    setCurrentUser(null);
    setUsers([]);
    setGroups([]);
    setAssignments([]);
    setSubmissions([]);
  }, []);

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      const { firstName, lastName } = parseName(name);
      try {
        await api.auth.register({
          username: email.split("@")[0] || email,
          email,
          password,
          confirmedPassword: password,
          firstName,
          lastName,
          role: "student",
        });
        return await login(email, password);
      } catch (error) {
        console.error("Registration failed", error);
        return false;
      }
    },
    [login]
  );

  const createUser = useCallback(
    async (
      email: string,
      password: string,
      name: string,
      role: "admin" | "user" | "teacher" | "student" = "user"
    ) => {
      const { firstName, lastName } = parseName(name);
      try {
        const result = await api.auth.register({
          username: email.split("@")[0] || email,
          email,
          password,
          confirmedPassword: password,
          firstName,
          lastName,
          role,
        });
        void bootstrap();
        return !!result;
      } catch (error) {
        console.error("Create user failed", error);
        return false;
      }
    },
    [bootstrap]
  );

  const updateUser = useCallback(
    async (id: string, updates: Partial<User>) => {
      try {
        const payload = {
          email: updates.email,
          firstName: updates.name?.split(" ")[0],
          lastName: updates.name?.split(" ").slice(1).join(" "),
          avatarUrl: updates.profileImage,
        };

        const response =
          currentUser?.id === id
            ? await api.users.updateCurrentUser(payload)
            : await api.users.updateUserByAdmin(id, payload);

        const updated = mapUserResponse(response.data);
        setUsers((prev) =>
          prev.map((user) => (user.id === updated.id ? updated : user))
        );
        if (updated.id === currentUser?.id) {
          setCurrentUser(updated);
        }
        return true;
      } catch (error) {
        console.error("Update user failed", error);
        return false;
      }
    },
    [currentUser]
  );

  const deleteUser = useCallback(async (id: string) => {
    try {
      await api.users.disableUser(id);
      setUsers((prev) => prev.filter((user) => user.id !== id));
      return true;
    } catch (error) {
      console.error("Delete user failed", error);
      return false;
    }
  }, []);

  const createGroup = useCallback(async (name: string, description: string) => {
    try {
      const response = await api.groups.createGroup({ name, description });
      const group = mapGroupResponse(response.data);
      setGroups((prev) => [...prev, group]);
      return group;
    } catch (error) {
      console.error("Create group failed", error);
      return null;
    }
  }, []);

  const deleteGroup = useCallback(async (id: string) => {
    try {
      await api.groups.deleteGroup(id);
      setGroups((prev) => prev.filter((group) => group.id !== id));
      setAssignments((prev) =>
        prev.filter((assignment) => assignment.groupId !== id)
      );
      setSubmissions((prev) =>
        prev.filter((submission) => submission.assignmentId !== id)
      );
      return true;
    } catch (error) {
      console.error("Delete group failed", error);
      return false;
    }
  }, []);

  const joinGroup = useCallback(
    async (code: string) => {
      if (!currentUser) return false;
      const normalized = code.trim().toUpperCase();
      const targetGroup = groups.find((group) => group.code === normalized);
      if (!targetGroup) {
        await bootstrap();
        return false;
      }

      if (targetGroup.members.includes(currentUser.id)) {
        return true;
      }

      try {
        await api.groups.addStudent(targetGroup.id, currentUser.id);
        setGroups((prev) =>
          prev.map((group) =>
            group.id === targetGroup.id
              ? {
                  ...group,
                  members: [...new Set([...group.members, currentUser.id])],
                }
              : group
          )
        );
        return true;
      } catch (error) {
        console.error("Join group failed", error);
        return false;
      }
    },
    [bootstrap, currentUser, groups]
  );

  const createAssignment = useCallback(
    async (assignment: Omit<Assignment, "id" | "createdAt" | "updatedAt">) => {
      try {
        const response = await api.assignments.createAssignment({
          title: assignment.title,
          description: assignment.description,
          group_id: assignment.groupId,
          due_date: assignment.dueDate,
        });
        const mapped = mapAssignmentResponse(response.data);
        setAssignments((prev) => [...prev, mapped]);
      } catch (error) {
        console.error("Create assignment failed", error);
      }
    },
    []
  );

  const updateAssignment = useCallback(
    async (id: string, updates: Partial<Assignment>) => {
      try {
        await api.assignments.updateAssignment(id, {
          title: updates.title,
          description: updates.description,
          due_date: updates.dueDate,
        });
        setAssignments((prev) =>
          prev.map((assignment) =>
            assignment.id === id ? { ...assignment, ...updates } : assignment
          )
        );
      } catch (error) {
        console.error("Update assignment failed", error);
      }
    },
    []
  );

  const createSubmission = useCallback(
    async (
      submission: Omit<Submission, "id" | "submittedAt" | "updatedAt">
    ) => {
      try {
        const response = await api.submissions.submitAssignment({
          assignment_id: submission.assignmentId,
          comment: submission.content,
          submission_file: submission.attachments?.map((file) => file.data),
        });
        const mapped = mapSubmissionResponse(response.data);
        setSubmissions((prev) => dedupeById([...prev, mapped]));
      } catch (error) {
        console.error("Create submission failed", error);
      }
    },
    []
  );

  const updateSubmission = useCallback(
    async (id: string, updates: Partial<Submission>) => {
      try {
        await api.submissions.updateSubmission(id, {
          comment: updates.content,
          status: updates.grade ? "GRADED" : undefined,
        });
        setSubmissions((prev) =>
          prev.map((submission) =>
            submission.id === id ? { ...submission, ...updates } : submission
          )
        );
      } catch (error) {
        console.error("Update submission failed", error);
      }
    },
    []
  );

  const gradeSubmission = useCallback(
    async (id: string, grade: number, feedback?: string) => {
      try {
        await api.grades.assignGrade({
          submission_id: id,
          score: grade,
          feedback,
        });
        setSubmissions((prev) =>
          prev.map((submission) =>
            submission.id === id
              ? {
                  ...submission,
                  grade,
                  feedback,
                  gradedAt: new Date().toISOString(),
                }
              : submission
          )
        );
      } catch (error) {
        console.error("Grade submission failed", error);
      }
    },
    []
  );

  const getMyGroups = useCallback(() => {
    if (!currentUser) return [];
    return groups.filter(
      (group) =>
        group.createdBy === currentUser.id ||
        group.members.includes(currentUser.id)
    );
  }, [currentUser, groups]);

  const getGroupsITeach = useCallback(() => {
    if (!currentUser) return [];
    return groups.filter((group) => group.createdBy === currentUser.id);
  }, [currentUser, groups]);

  const getGroupsIAmStudentIn = useCallback(() => {
    if (!currentUser) return [];
    return groups.filter((group) => group.members.includes(currentUser.id));
  }, [currentUser, groups]);

  const addNotification = useCallback(
    (notification: Omit<Notification, "id" | "createdAt">) => {
      const newNotification: Notification = {
        ...notification,
        id: Date.now().toString() + Math.random(),
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [...prev, newNotification]);
    },
    []
  );

  const getNotifications = useCallback(() => {
    if (!currentUser) return [];
    return notifications
      .filter((notification) => notification.userId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [currentUser, notifications]);

  const markNotificationAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  }, []);

  const clearNotifications = useCallback(() => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.filter((notification) => notification.userId !== currentUser.id)
    );
  }, [currentUser]);

  const createAnnouncement = useCallback(
    (announcement: Omit<Announcement, "id" | "createdAt">) => {
      const newAnnouncement: Announcement = {
        ...announcement,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      setAnnouncements((prev) => [...prev, newAnnouncement]);

      const group = groups.find((g) => g.id === announcement.groupId);
      if (group) {
        group.members.forEach((memberId) => {
          if (memberId !== announcement.teacherId) {
            addNotification({
              userId: memberId,
              type: "announcement",
              title: "New Announcement",
              message: `${
                users.find((u) => u.id === announcement.teacherId)?.name ||
                "Teacher"
              } posted: ${announcement.title}`,
              relatedId: newAnnouncement.id,
              read: false,
            });
          }
        });
      }
    },
    [addNotification, groups, users]
  );

  const getGroupAnnouncements = useCallback(
    (groupId: string) =>
      announcements
        .filter((announcement) => announcement.groupId === groupId)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [announcements]
  );

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) =>
      prev.filter((announcement) => announcement.id !== id)
    );
  }, []);

  const sendMessage = useCallback(
    (recipientId: string, content: string, groupId?: string) => {
      if (!currentUser) return;

      const newMessage: Message = {
        id: Date.now().toString(),
        senderId: currentUser.id,
        recipientId,
        groupId,
        content,
        createdAt: new Date().toISOString(),
        read: false,
      };

      setMessages((prev) => [...prev, newMessage]);

      addNotification({
        userId: recipientId,
        type: "message",
        title: "New Message",
        message: `${currentUser.name} sent you a message`,
        relatedId: newMessage.id,
        read: false,
      });
    },
    [addNotification, currentUser]
  );

  const getMessages = useCallback(
    (withUserId: string) => {
      if (!currentUser) return [];

      return messages
        .filter(
          (message) =>
            (message.senderId === currentUser.id &&
              message.recipientId === withUserId) ||
            (message.senderId === withUserId &&
              message.recipientId === currentUser.id)
        )
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
    },
    [currentUser, messages]
  );

  const markMessageAsRead = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id ? { ...message, read: true } : message
      )
    );
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      currentUser,
      users,
      groups,
      assignments,
      submissions,
      announcements,
      messages,
      notifications,
      loading,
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
    }),
    [
      addNotification,
      announcements,
      assignments,
      clearNotifications,
      createAnnouncement,
      createAssignment,
      createGroup,
      createSubmission,
      createUser,
      currentUser,
      deleteAnnouncement,
      deleteGroup,
      deleteUser,
      getGroupAnnouncements,
      getGroupsIAmStudentIn,
      getGroupsITeach,
      getMessages,
      getMyGroups,
      getNotifications,
      gradeSubmission,
      groups,
      joinGroup,
      loading,
      login,
      logout,
      markMessageAsRead,
      markNotificationAsRead,
      messages,
      notifications,
      register,
      submissions,
      sendMessage,
      updateAssignment,
      updateSubmission,
      updateUser,
      users,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
