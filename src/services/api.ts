const API_PREFIX = '/api';

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function authHeaders(json = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (json) headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem('prepconcours_token');
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function smartFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  try {
    const response = await fetch(`${API_PREFIX}${endpoint}`, options);
    if (response.status !== 502) return response;
  } catch {
    // The direct Django URL is useful when the Vite/Express proxy is not running.
  }
  return fetch(`http://127.0.0.1:8000/api${endpoint}`, options);
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await smartFetch(endpoint, options);
  } catch {
    throw new ApiError('Le serveur de données est indisponible. Démarrez le backend puis réessayez.', 0);
  }
  const text = await response.text();
  let data: any = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = { error: text }; }
  }
  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new CustomEvent('prepconcours:unauthorized'));
    throw new ApiError(data?.error || `Erreur serveur (${response.status}).`, response.status, data);
  }
  return data as T;
}

const jsonOptions = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: authHeaders(true),
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const checkBackendHealth = () => apiRequest<any>('/health/');

export async function loginUser(email: string, password: string) {
  const data = await apiRequest<any>('/auth/login/', jsonOptions('POST', { email, password }));
  localStorage.setItem('prepconcours_token', data.token);
  return data;
}

export async function registerUser(payload: { name: string; email: string; password: string; role: 'candidat' | 'enseignant' | 'admin'; phone?: string; targetConcours?: string }) {
  const data = await apiRequest<any>('/auth/register/', jsonOptions('POST', payload));
  localStorage.setItem('prepconcours_token', data.token);
  return data;
}

export const getCurrentUser = () => apiRequest<any>('/auth/me/', { headers: authHeaders(false) }).then((r) => r.user);

export async function logoutUser() {
  try { await apiRequest<void>('/auth/logout/', jsonOptions('POST')); } finally {
    localStorage.removeItem('prepconcours_token');
  }
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const data = await apiRequest<any>('/auth/change-password/', jsonOptions('POST', { currentPassword, newPassword }));
  localStorage.setItem('prepconcours_token', data.token);
  return data;
}

export const fetchProfile = () => apiRequest<any>('/profile/', { headers: authHeaders(false) }).then((r) => r.user);
export const updateProfile = (payload: Record<string, unknown>) => apiRequest<any>('/profile/', jsonOptions('PATCH', payload)).then((r) => r.user);
export const uploadProfileAvatar = (file: File) => {
  const form = new FormData();
  form.append('avatar', file);
  return apiRequest<{ avatarUrl: string; user: any }>('/profile/avatar/', { method: 'POST', headers: authHeaders(false), body: form });
};

export const fetchConcours = () => apiRequest<any[]>('/concours/', { headers: authHeaders(false) });
export const createConcours = (payload: Record<string, unknown>) => apiRequest<any>('/concours/', jsonOptions('POST', payload));
export const updateConcours = (id: number, payload: Record<string, unknown>) => apiRequest<any>(`/concours/${id}/`, jsonOptions('PATCH', payload));
export const deleteConcours = (id: number) => apiRequest<void>(`/concours/${id}/`, jsonOptions('DELETE'));

export const fetchEnrollments = () => apiRequest<any[]>('/enrollments/', { headers: authHeaders(false) });
export const enrollInConcourse = (concourseId: string) => apiRequest<any>('/enrollments/', jsonOptions('POST', { concourseId }));
export const leaveConcourse = (concourseId: string) => apiRequest<void>(`/enrollments/?concourseId=${encodeURIComponent(concourseId)}`, jsonOptions('DELETE'));

export const fetchContent = (kind?: string, concourseCode?: string) => {
  const params = new URLSearchParams();
  if (kind) params.set('kind', kind);
  if (concourseCode) params.set('concourseCode', concourseCode);
  return apiRequest<any[]>(`/content/${params.size ? `?${params}` : ''}`, { headers: authHeaders(false) });
};
export const fetchMyContent = () => apiRequest<any[]>('/content/?mine=1', { headers: authHeaders(false) });
export const createContent = (payload: Record<string, unknown>) => apiRequest<any>('/content/', jsonOptions('POST', payload));
export const updateContent = (id: number, payload: Record<string, unknown>) => apiRequest<any>(`/content/${id}/`, jsonOptions('PATCH', payload));
export const deleteContent = (id: number) => apiRequest<void>(`/content/${id}/`, jsonOptions('DELETE'));

export const fetchProgress = (kind?: string) => apiRequest<any[]>(`/progress/${kind ? `?kind=${encodeURIComponent(kind)}` : ''}`, { headers: authHeaders(false) });
export const saveProgress = (payload: { contentId: number; progress?: Record<string, unknown>; completed?: boolean; score?: number | null }) => apiRequest<any>('/progress/', jsonOptions('POST', payload));

export const fetchActivities = (type?: string) => apiRequest<any[]>(`/activities/${type ? `?type=${encodeURIComponent(type)}` : ''}`, { headers: authHeaders(false) });
export const createActivity = (payload: Record<string, unknown>) => apiRequest<any>('/activities/', jsonOptions('POST', payload));
export const fetchActivitySummary = () => apiRequest<any>('/activities/summary/', { headers: authHeaders(false) });
export const heartbeatStudySession = (payload: { sessionKey: string; action?: 'heartbeat' | 'end'; context?: Record<string, unknown> }) => apiRequest<any>('/study-sessions/', jsonOptions('POST', payload));

export const fetchResources = (concourseId?: string) => apiRequest<any[]>(`/resources/${concourseId ? `?concourseId=${encodeURIComponent(concourseId)}` : ''}`, { headers: authHeaders(false) });
export const createResource = (payload: Record<string, unknown>) => apiRequest<any>('/resources/', jsonOptions('POST', payload));
export const deleteResource = (id: number) => apiRequest<void>(`/resources/${id}/`, jsonOptions('DELETE'));

export const fetchSubmissions = () => apiRequest<any[]>('/submissions/', { headers: authHeaders(false) });
export const createSubmission = (payload: Record<string, unknown>) => apiRequest<any>('/submissions/', jsonOptions('POST', payload));
export const moderateSubmission = (id: number, statusDecision: 'approved' | 'rejected') => apiRequest<any>(`/submissions/${id}/moderate/`, jsonOptions('PATCH', { status: statusDecision }));

export const fetchForumTopics = () => apiRequest<any[]>('/forum/', { headers: authHeaders(false) });
export const createForumTopic = (payload: Record<string, unknown>) => apiRequest<any>('/forum/', jsonOptions('POST', payload));
export const createForumReply = (topicId: number, payload: Record<string, unknown>) => apiRequest<any>(`/forum/${topicId}/reply/`, jsonOptions('POST', payload));
export const toggleForumLike = (topicId: number | string) => apiRequest<any>(`/forum/${topicId}/like/`, jsonOptions('POST'));

export const fetchLeaderboard = () => apiRequest<any[]>('/leaderboard/', { headers: authHeaders(false) });
export const submitQuizAttempt = (payload: { quizTitle: string; score: number; total: number }) => apiRequest<any>('/leaderboard/', jsonOptions('POST', payload));

export const fetchCalendarEvents = () => apiRequest<any[]>('/calendar/', { headers: authHeaders(false) });
export const createCalendarEvent = (payload: Record<string, unknown>) => apiRequest<any>('/calendar/', jsonOptions('POST', payload));
export const updateCalendarEvent = (id: number | string, payload: Record<string, unknown>) => apiRequest<any>(`/calendar/${id}/`, jsonOptions('PATCH', payload));
export const deleteCalendarEvent = (id: number | string) => apiRequest<void>(`/calendar/${id}/`, jsonOptions('DELETE'));

export const fetchNotifications = () => apiRequest<any[]>('/notifications/', { headers: authHeaders(false) });
export const markNotificationsRead = (id?: number | string) => apiRequest<any>('/notifications/', jsonOptions('PATCH', id ? { id } : {}));

export const fetchTutors = () => apiRequest<any[]>('/tutors/', { headers: authHeaders(false) });
export const fetchTutorMessages = (userId?: number | string) => apiRequest<any[]>(`/tutor-messages/${userId ? `?with=${encodeURIComponent(userId)}` : ''}`, { headers: authHeaders(false) });
export const sendTutorMessage = (payload: { recipientId: number | string; text: string; attachmentUrl?: string }) => apiRequest<any>('/tutor-messages/', jsonOptions('POST', payload));
export const fetchAppointments = () => apiRequest<any[]>('/appointments/', { headers: authHeaders(false) });
export const createAppointment = (payload: { tutorId: number | string; scheduledAt: string; topic: string }) => apiRequest<any>('/appointments/', jsonOptions('POST', payload));
export const updateAppointment = (payload: { id: number | string; status: string }) => apiRequest<any>('/appointments/', jsonOptions('PATCH', payload));

export const fetchSubscriptions = () => apiRequest<any[]>('/subscriptions/', { headers: authHeaders(false) });
export const createSubscription = (payload: { planId: number | string; paymentMethod?: string; phone?: string; phoneNumber?: string }) => apiRequest<any>('/subscriptions/', jsonOptions('POST', payload));
export const verifySubscription = (subscriptionId?: number | string) => apiRequest<any>('/subscriptions/verify/', jsonOptions('POST', { subscriptionId }));
export const fetchWorkSubmissions = () => apiRequest<any[]>('/work-submissions/', { headers: authHeaders(false) });
export const createWorkSubmission = (payload: Record<string, unknown>) => apiRequest<any>('/work-submissions/', jsonOptions('POST', payload));
export const reviewWorkSubmission = (payload: { id: number | string; teacherScore: number; teacherFeedback: string; status?: 'reviewed' | 'returned' }) => apiRequest<any>('/work-submissions/', jsonOptions('PATCH', payload));

export const fetchAdminUsers = () => apiRequest<any[]>('/admin/users/', { headers: authHeaders(false) });
export const createAdminUser = (payload: Record<string, unknown>) => apiRequest<any>('/admin/users/', jsonOptions('POST', payload));
export const updateAdminUser = (id: number, payload: Record<string, unknown>) => apiRequest<any>(`/admin/users/${id}/`, jsonOptions('PATCH', payload));
export const fetchAdminOverview = () => apiRequest<any>('/admin/overview/', { headers: authHeaders(false) });
export const fetchTeacherOverview = () => apiRequest<any>('/teacher/overview/', { headers: authHeaders(false) });

export const evalOralJury = (payload: Record<string, unknown>) => apiRequest<any>('/gemini/jury-eval/', jsonOptions('POST', payload));
export const chatWithTutor = (payload: Record<string, unknown>) => apiRequest<any>('/gemini/tutor-chat/', jsonOptions('POST', payload));
export const generateQuizFromDoc = (payload: Record<string, unknown>) => apiRequest<any>('/gemini/generate-quiz/', jsonOptions('POST', payload));
export const generateMaterialFromDoc = (payload: Record<string, unknown>) => apiRequest<any>('/gemini/generate-material/', jsonOptions('POST', payload));
export const orientationChat = (payload: Record<string, unknown>) => apiRequest<any>('/gemini/orientation-chat/', jsonOptions('POST', payload));
export const gradeAnswer = (payload: Record<string, unknown>) => apiRequest<any>('/gemini/grade-answer/', jsonOptions('POST', payload));
export const extractDocumentText = (payload: { fileName: string; dataBase64: string }) => apiRequest<{ text: string; pages: number }>('/documents/extract/', jsonOptions('POST', payload));

export const safeResourceBlobUrl = (url: string): string => {
  if (!url) return '';
  if (url.startsWith('data:')) {
    try {
      const parts = url.split(',');
      const mimeMatch = parts[0].match(/:(.*?);/);
      const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
      const bstr = atob(parts[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const blob = new Blob([u8arr], { type: mime });
      return URL.createObjectURL(blob);
    } catch {
      return url;
    }
  }
  return url;
};
