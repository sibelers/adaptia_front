const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

export interface SchoolResponse {
  id: string;
  name: string;
}

export interface CreateStudentRequest {
  name: string;
  schoolId: string;
  academicYear: string;
  birthDate?: string | null;
  cid?: string | null;
  interests?: string | null;
  sensitivitiesAndTriggers?: string | null;
  externalSupport?: string | null;
  communicationPreferences?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
  guardianEmail?: string | null;
  guardianRelationship?: string | null;
  observedNeurodivergence?: string | null;
  accommodationsNeeded?: string | null;
  readingWritingLevel?: string | null;
  generalNotes?: string | null;
}

export interface CreateStudentResponse {
  studentId: string;
  name: string;
  academicYear: string;
  schoolId: string;
}

export interface StudentResponse {
  studentId: string;
  name: string;
  academicYear: string;
  schoolId: string;
  birthDate?: string | null;
  observedNeurodivergence?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
  guardianEmail?: string | null;
  generalNotes?: string | null;
}

export interface CreateTeacherRequest {
  name: string;
  email: string;
  cpf: string;
  password: string;
  schoolId: string;
  subjects: string[];
  academicYears: string[];
}

export interface CreateTeacherResponse {
  teacherUserId: string;
  name: string;
  email: string;
  schoolId: string;
}

async function request<T>(path: string, init: RequestInit = {}, accessToken?: string): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("A URL da API não está configurada para este ambiente.");
  }

  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as {
      description?: string;
      message?: string;
      errors?: { message: string }[];
    } | null;
    const serverMessage = body?.description ?? body?.message ?? body?.errors?.map((error) => error.message).join(" ");
    const message = response.status === 401 && path !== "/auth/login"
      ? "Sua sessão expirou. Entre novamente para continuar."
      : response.status === 403
        ? "Acesso negado. Seu perfil não tem permissão para realizar esta ação."
        : serverMessage ?? `Erro HTTP ${response.status}`;
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function login(payload: LoginRequest): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) });
}

export function refreshSession(refreshToken: string): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) });
}

export function logout(accessToken: string): Promise<void> {
  return request<void>("/auth/logout", { method: "POST" }, accessToken);
}

export function getSchool(schoolId: string, accessToken: string): Promise<SchoolResponse> {
  return request<SchoolResponse>(`/schools/${encodeURIComponent(schoolId)}`, { method: "GET" }, accessToken);
}

export function listSchools(accessToken: string): Promise<SchoolResponse[]> {
  return request<SchoolResponse[]>("/schools?onlyActive=true", { method: "GET" }, accessToken);
}

export function createStudent(payload: CreateStudentRequest, accessToken: string): Promise<CreateStudentResponse> {
  return request<CreateStudentResponse>("/students", { method: "POST", body: JSON.stringify(payload) }, accessToken);
}

export function listStudents(schoolId: string, accessToken: string): Promise<StudentResponse[]> {
  return request<StudentResponse[]>(`/students?schoolId=${encodeURIComponent(schoolId)}`, { method: "GET" }, accessToken);
}

export function createTeacher(payload: CreateTeacherRequest, accessToken: string): Promise<CreateTeacherResponse> {
  return request<CreateTeacherResponse>("/teachers", { method: "POST", body: JSON.stringify(payload) }, accessToken);
}