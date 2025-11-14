// Auto-generated from OOAD API schema (trimmed to app needs)
// Requests
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmedPassword: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface CreateGroupRequest {
  name: string;
  description: string;
}

export interface UpdateGroupRequest {
  name: string;
  description?: string;
}

export interface CreateAssignmentRequest {
  title: string;
  description: string;
  group_id: string;
  due_date: string;
}

export interface UpdateAssignmentRequest {
  title?: string;
  description?: string;
  due_date?: string;
}

export interface SubmitAssignmentRequest {
  assignment_id: string;
  submission_file?: string[];
  comment?: string;
}

export interface UpdateSubmissionRequest {
  comment?: string;
  status?: "SUBMITTED" | "LATE" | "GRADED";
}

export interface AssignGradeRequest {
  submission_id: string;
  score: number;
  feedback?: string;
}

export interface UpdateGradeRequest {
  score?: number;
  feedback?: string;
}

export interface UpdateUserRequest {
  email?: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  profileUser?: string;
}

// Generic response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  status: number;
  data: T;
  timestamp: string;
}

// Core response shapes
export interface UserResponse {
  id: string;
  profile_user?: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface GroupResponse {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  studentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentResponse {
  id: string;
  title: string;
  description: string;
  due_date: string;
  teacher_id: string;
  group_id: string;
  created_at: string;
  updated_at: string;
}

export interface SubmissionResponse {
  id: string;
  assignment_id: string;
  student_id: string;
  submission_file: string[];
  comment: string;
  status: string;
  submitted_at: string;
  updated_at: string;
}

export interface GradeResponse {
  id: string;
  submission_id: string;
  student_id: string;
  student_name?: string;
  assignment_id: string;
  assignment_title?: string;
  score: number;
  feedback?: string;
  graded_at: string;
}

export interface SubmissionFileResponse {
  name: string;
  extension: string;
  mimeTypeFile: string;
  uri: string;
  size: number;
}

export type ApiResponseLoginResponse = ApiResponse<{
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in: number;
  token_type: string;
  scope: string;
}>;

export type ApiResponseRegisterResponse = ApiResponse<{
  userId: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  refreshToken: string;
  accessToken: string;
  emailVerified: boolean;
}>;

export type ApiResponseTokenResponse = ApiResponse<{
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in: number;
  token_type: string;
  scope: string;
  session_state: string;
}>;

export type ApiResponseUserResponse = ApiResponse<UserResponse>;
export type ApiResponseListUserResponse = ApiResponse<UserResponse[]>;
export type ApiResponseGroupResponse = ApiResponse<GroupResponse>;
export type ApiResponseListGroupResponse = ApiResponse<GroupResponse[]>;
export type ApiResponseAssignmentResponse = ApiResponse<AssignmentResponse>;
export type ApiResponseListAssignmentResponse = ApiResponse<
  AssignmentResponse[]
>;
export type ApiResponseSubmissionResponse = ApiResponse<SubmissionResponse>;
export type ApiResponseListSubmissionResponse = ApiResponse<
  SubmissionResponse[]
>;
export type ApiResponseGradeResponse = ApiResponse<GradeResponse>;
export type ApiResponseListGradeResponse = ApiResponse<GradeResponse[]>;
export type ApiResponseSubmissionFileResponse =
  ApiResponse<SubmissionFileResponse>;
export type ApiResponseListSubmissionFileResponse = ApiResponse<
  SubmissionFileResponse[]
>;
export type ApiResponseVoid = ApiResponse<unknown>;
