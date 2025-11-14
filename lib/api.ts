import type {
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  CreateGroupRequest,
  UpdateGroupRequest,
  CreateAssignmentRequest,
  UpdateAssignmentRequest,
  SubmitAssignmentRequest,
  UpdateSubmissionRequest,
  AssignGradeRequest,
  UpdateGradeRequest,
  UpdateUserRequest,
  ApiResponseLoginResponse,
  ApiResponseRegisterResponse,
  ApiResponseTokenResponse,
  ApiResponseUserResponse,
  ApiResponseListUserResponse,
  ApiResponseGroupResponse,
  ApiResponseListGroupResponse,
  ApiResponseAssignmentResponse,
  ApiResponseListAssignmentResponse,
  ApiResponseSubmissionResponse,
  ApiResponseListSubmissionResponse,
  ApiResponseGradeResponse,
  ApiResponseListGradeResponse,
  ApiResponseSubmissionFileResponse,
  ApiResponseListSubmissionFileResponse,
  ApiResponseVoid,
} from "./api-types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/proxy";
const ACCESS_TOKEN_KEY = "ooad_access_token";
const REFRESH_TOKEN_KEY = "ooad_refresh_token";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public payload?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const isFormData = (body: BodyInit | null | undefined): body is FormData =>
  body instanceof FormData;

const getAccessToken = () =>
  typeof window === "undefined" ? null : localStorage.getItem(ACCESS_TOKEN_KEY);
const getRefreshToken = () =>
  typeof window === "undefined"
    ? null
    : localStorage.getItem(REFRESH_TOKEN_KEY);
const setAccessToken = (token: string) => {
  if (typeof window !== "undefined")
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
};
const setRefreshToken = (token: string) => {
  if (typeof window !== "undefined")
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
};
const clearTokens = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
};

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  const payload: RefreshTokenRequest = {
    refresh_token: refreshToken,
  };

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    clearTokens();
    return false;
  }

  const data: ApiResponseTokenResponse = await response.json();
  setAccessToken(data.data.access_token);
  setRefreshToken(data.data.refresh_token);
  return true;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!isFormData(options.body) && options.body !== undefined) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && retry && (await refreshAccessToken())) {
    return request<T>(endpoint, options, false);
  }

  const contentType = response.headers.get("content-type");
  const data =
    contentType && contentType.includes("application/json")
      ? await response.json()
      : await response.text();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      (data as any)?.message || "API request failed",
      data
    );
  }

  return data as T;
}

export const tokenUtils = {
  setToken: setAccessToken,
  getToken: getAccessToken,
  removeToken: () => localStorage.removeItem(ACCESS_TOKEN_KEY),
  setRefreshToken,
  getRefreshToken,
  removeRefreshToken: () => localStorage.removeItem(REFRESH_TOKEN_KEY),
  clear: clearTokens,
};

const authApi = {
  login: (payload: LoginRequest) =>
    request<ApiResponseLoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload: RegisterRequest) =>
    request<ApiResponseRegisterResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resetPassword: (payload: { email: string; newPassword: string }) =>
    request<ApiResponseVoid>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

const userApi = {
  getCurrentUser: () => request<ApiResponseUserResponse>("/users/me"),
  getAllUsers: () => request<ApiResponseListUserResponse>("/users"),
  updateCurrentUser: (payload: UpdateUserRequest) =>
    request<ApiResponseUserResponse>("/users/update/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  updateUserByAdmin: (userId: string, payload: UpdateUserRequest) =>
    request<ApiResponseUserResponse>(`/users/update/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  disableUser: (userId: string) =>
    request<ApiResponseVoid>(`/users/${userId}`, {
      method: "PATCH",
    }),
};

const groupApi = {
  createGroup: (payload: CreateGroupRequest) =>
    request<ApiResponseGroupResponse>("/groups", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getGroup: (groupId: string) =>
    request<ApiResponseGroupResponse>(`/groups/${groupId}`),
  updateGroup: (groupId: string, payload: UpdateGroupRequest) =>
    request<ApiResponseGroupResponse>(`/groups/${groupId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteGroup: (groupId: string) =>
    request<ApiResponseVoid>(`/groups/${groupId}`, {
      method: "DELETE",
    }),
  getTeacherGroups: () =>
    request<ApiResponseListGroupResponse>("/groups/teacher"),
  getStudentGroups: () =>
    request<ApiResponseListGroupResponse>("/groups/student"),
  addStudent: (groupId: string, studentId: string) =>
    request<ApiResponseGroupResponse>(
      `/groups/${groupId}/students/${studentId}`,
      {
        method: "POST",
      }
    ),
  removeStudent: (groupId: string, studentId: string) =>
    request<ApiResponseGroupResponse>(
      `/groups/${groupId}/students/${studentId}`,
      {
        method: "DELETE",
      }
    ),
};

const assignmentApi = {
  createAssignment: (payload: CreateAssignmentRequest) =>
    request<ApiResponseAssignmentResponse>("/assignments", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getAssignment: (assignmentId: string) =>
    request<ApiResponseAssignmentResponse>(`/assignments/${assignmentId}`),
  updateAssignment: (assignmentId: string, payload: UpdateAssignmentRequest) =>
    request<ApiResponseAssignmentResponse>(`/assignments/${assignmentId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteAssignment: (assignmentId: string) =>
    request<ApiResponseVoid>(`/assignments/${assignmentId}`, {
      method: "PATCH",
    }),
  getTeacherAssignments: () =>
    request<ApiResponseListAssignmentResponse>("/assignments/teacher"),
  getStudentAssignments: () =>
    request<ApiResponseListAssignmentResponse>("/assignments/student"),
};

const submissionApi = {
  submitAssignment: (payload: SubmitAssignmentRequest) =>
    request<ApiResponseSubmissionResponse>("/submissions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getSubmission: (submissionId: string) =>
    request<ApiResponseSubmissionResponse>(`/submissions/${submissionId}`),
  updateSubmission: (submissionId: string, payload: UpdateSubmissionRequest) =>
    request<ApiResponseSubmissionResponse>(`/submissions/${submissionId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteSubmission: (submissionId: string) =>
    request<ApiResponseVoid>(`/submissions/${submissionId}`, {
      method: "DELETE",
    }),
  getStudentSubmissions: () =>
    request<ApiResponseListSubmissionResponse>("/submissions/me"),
  getAssignmentSubmissions: (assignmentId: string) =>
    request<ApiResponseListSubmissionResponse>(
      `/submissions/assignment/${assignmentId}`
    ),
};

const gradeApi = {
  assignGrade: (payload: AssignGradeRequest) =>
    request<ApiResponseGradeResponse>("/grades", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getGrade: (gradeId: string) =>
    request<ApiResponseGradeResponse>(`/grades/${gradeId}`),
  updateGrade: (gradeId: string, payload: UpdateGradeRequest) =>
    request<ApiResponseGradeResponse>(`/grades/${gradeId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteGrade: (gradeId: string) =>
    request<ApiResponseVoid>(`/grades/${gradeId}`, {
      method: "PATCH",
    }),
  getTeacherGrades: () =>
    request<ApiResponseListGradeResponse>("/grades/teacher"),
  getStudentGrades: () =>
    request<ApiResponseListGradeResponse>("/grades/student"),
};

const fileApi = {
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<ApiResponseSubmissionFileResponse>(
      "/submission-files/upload",
      {
        method: "POST",
        body: formData,
      }
    );
  },
  uploadMultipleFiles: (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return request<ApiResponseListSubmissionFileResponse>(
      "/submission-files/upload-multiple",
      {
        method: "POST",
        body: formData,
      }
    );
  },
  downloadFile: async (fileName: string) => {
    const token = getAccessToken();
    const response = await fetch(
      `${API_BASE_URL}/submission-files/download/${fileName}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    );
    if (!response.ok) {
      throw new ApiError(response.status, "Failed to download file");
    }
    return response.blob();
  },
  deleteFile: (fileName: string) =>
    request<ApiResponseVoid>(`/submission-files/${fileName}`, {
      method: "DELETE",
    }),
};

export const api = {
  auth: authApi,
  users: userApi,
  groups: groupApi,
  assignments: assignmentApi,
  submissions: submissionApi,
  grades: gradeApi,
  files: fileApi,
};
