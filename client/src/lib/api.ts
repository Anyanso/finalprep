import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 60000, // 60s for AI generation
});

// ── Courses ──────────────────────────────────────────
export const getCourses = () => api.get("/courses").then((r) => r.data);
export const getCourse = (id: string) => api.get(`/courses/${id}`).then((r) => r.data);
export const createCourse = (data: { name: string; code?: string; description?: string; color?: string }) =>
  api.post("/courses", data).then((r) => r.data);
export const updateCourse = (id: string, data: Partial<{ name: string; code: string; description: string; color: string }>) =>
  api.patch(`/courses/${id}`, data).then((r) => r.data);
export const deleteCourse = (id: string) => api.delete(`/courses/${id}`).then((r) => r.data);

// ── Materials ────────────────────────────────────────
export const getMaterials = (courseId: string) =>
  api.get("/materials", { params: { courseId } }).then((r) => r.data);

export const uploadMaterials = (courseId: string, type: string, files: File[]) => {
  const fd = new FormData();
  fd.append("courseId", courseId);
  fd.append("type", type);
  files.forEach((f) => fd.append("files", f));
  return api.post("/materials/upload", fd, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);
};

export const pasteMaterial = (courseId: string, name: string, content: string, type: string) =>
  api.post("/materials/paste", { courseId, name, content, type }).then((r) => r.data);

export const deleteMaterial = (id: string) => api.delete(`/materials/${id}`).then((r) => r.data);

// ── Quiz / Sessions ───────────────────────────────────
export const generateQuiz = (data: {
  courseId: string;
  count: number;
  difficulty: string;
  questionType: string;
  materialIds?: string[];
}) => api.post("/quiz/generate", data).then((r) => r.data);

export const getSessions = (courseId?: string) =>
  api.get("/sessions", { params: courseId ? { courseId } : {} }).then((r) => r.data);

export const getSession = (id: string) => api.get(`/sessions/${id}`).then((r) => r.data);

export const submitAnswer = (sessionId: string, questionIndex: number, userAnswer: string) =>
  api.post(`/sessions/${sessionId}/answer`, { questionIndex, userAnswer }).then((r) => r.data);

export const completeSession = (sessionId: string) =>
  api.post(`/sessions/${sessionId}/complete`).then((r) => r.data);

export const deleteSession = (id: string) => api.delete(`/sessions/${id}`).then((r) => r.data);

// ── Stats ─────────────────────────────────────────────
export const getStats = () => api.get("/stats").then((r) => r.data);

export default api;
