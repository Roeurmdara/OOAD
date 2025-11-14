import type {
  Assignment,
  FileAttachment,
  Group,
  Submission,
  User,
} from "./types";
import type {
  AssignmentResponse,
  GroupResponse,
  SubmissionResponse,
  UserResponse,
} from "./api-types";

const fallbackName = (first?: string, last?: string) =>
  [first, last].filter(Boolean).join(" ") || "Unnamed User";

const deriveRole = (profileUser?: string): string | undefined => {
  if (!profileUser) return undefined;
  const normalized = profileUser.toLowerCase();
  if (normalized.includes("admin")) return "admin";
  if (normalized.includes("teacher")) return "teacher";
  if (normalized.includes("student")) return "student";
  return profileUser;
};

const deriveGroupCode = (id: string) => id.slice(-6).toUpperCase();

const mapSubmissionFiles = (files?: string[]): FileAttachment[] =>
  (files || []).map((uri, index) => ({
    name: `File-${index + 1}`,
    size: 0,
    type: "",
    data: uri,
  }));

export const mapUserResponse = (payload: UserResponse): User => ({
  id: payload.id,
  email: payload.email,
  name: fallbackName(payload.first_name, payload.last_name) || payload.username,
  role:
    deriveRole(payload.profile_user) ||
    (payload.is_active ? "user" : undefined),
  createdAt: payload.created_at,
  profileImage: payload.avatar_url,
});

export const mapGroupResponse = (payload: GroupResponse): Group => ({
  id: payload.id,
  name: payload.name,
  description: payload.description,
  code: deriveGroupCode(payload.id),
  createdBy: payload.teacherId,
  members: payload.studentIds ?? [],
  createdAt: payload.createdAt,
});

export const mapAssignmentResponse = (
  payload: AssignmentResponse
): Assignment => ({
  id: payload.id,
  groupId: payload.group_id,
  title: payload.title,
  description: payload.description,
  dueDate: payload.due_date,
  teacherId: payload.teacher_id,
  attachments: [],
  createdAt: payload.created_at,
  updatedAt: payload.updated_at,
});

export const mapSubmissionResponse = (
  payload: SubmissionResponse
): Submission => ({
  id: payload.id,
  assignmentId: payload.assignment_id,
  studentId: payload.student_id,
  content: payload.comment,
  attachments: mapSubmissionFiles(payload.submission_file),
  submittedAt: payload.submitted_at,
  updatedAt: payload.updated_at,
  grade: undefined,
  feedback: undefined,
  gradedAt: undefined,
});
