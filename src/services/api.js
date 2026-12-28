import axios from 'axios';

const TOKEN_STORAGE_KEY = 'graphcv_access_token';
let memoryToken = null;

export function setAccessToken(token) {
  memoryToken = token || null;
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    return;
  }
}

export function getAccessToken() {
  if (memoryToken) return memoryToken;
  try {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
    memoryToken = stored || null;
    return memoryToken;
  } catch {
    return null;
  }
}

const rawBase = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  'http://localhost:8000'
).replace(/\/+$/, '');

export const API_V1_BASE = rawBase.endsWith('/api/v1') ? rawBase : `${rawBase}/api/v1`;

export const apiClient = axios.create({
  baseURL: API_V1_BASE,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    if (response.config?.responseType === 'blob') {
      return response.data;
    }
    return response.data?.data ?? response.data;
  },
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Request failed';
    const normalized = new Error(message);
    normalized.status = error?.response?.status ?? 0;
    normalized.data = error?.response?.data ?? null;
    return Promise.reject(normalized);
  }
);

function buildFormData(fields) {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value);
    }
  });
  return formData;
}

export const authApi = {
  register({ name, username, email, password }) {
    return apiClient.post('/users/register', { name, username, email, password });
  },
  login({ email, password }) {
    return apiClient.post('/users/login', { email, password });
  },
  logout() {
    return apiClient.post('/users/logout');
  },
  getCurrentUser() {
    return apiClient.get('/users/getcurrentuser');
  },
};

export const profileApi = {
  getProfile() {
    return apiClient.get('/users/profile');
  },
  updateProfile({ name, username }) {
    return apiClient.patch('/users/profile', { name, username });
  },
  addSkill({ name, category }) {
    return apiClient.post('/users/skills', { name, category });
  },
  replaceSkills({ skills }) {
    return apiClient.put('/users/skills', { skills });
  },
  deleteSkill(skillName) {
    return apiClient.delete(`/users/skills/${encodeURIComponent(skillName)}`);
  },
};

export const resumesApi = {
  uploadResume(file, name) {
    const body = buildFormData({ resume: file, name });
    return apiClient.post('/resumes', body);
  },
  listResumes() {
    return apiClient.get('/resumes');
  },
  getResume(resumeId) {
    return apiClient.get(`/resumes/${resumeId}`);
  },
  updateResume(resumeId, { name, isDefault }) {
    return apiClient.patch(`/resumes/${resumeId}`, { name, isDefault });
  },
  deleteResume(resumeId) {
    return apiClient.delete(`/resumes/${resumeId}`);
  },
  reExtractSkills(resumeId) {
    return apiClient.post(`/resumes/${resumeId}/re-extract-skills`);
  },
};

export const latexApi = {
  importResume(resumeId) {
    return apiClient.post(`/latex/${resumeId}/import`);
  },
  getLatex(resumeId) {
    return apiClient.get(`/latex/${resumeId}`);
  },
  saveLatex(resumeId, latexCode) {
    return apiClient.put(`/latex/${resumeId}`, { latexCode });
  },
  applySkills(resumeId, { skillsToAdd = [], skillsToRemove = [] }) {
    return apiClient.post(`/latex/${resumeId}/apply-skills`, {
      skillsToAdd,
      skillsToRemove,
    });
  },
  exportTex(resumeId) {
    return apiClient.get(`/latex/${resumeId}/export/tex`, { responseType: 'blob' });
  },
  exportPdf(resumeId, latexCode) {
    return apiClient.post(
      `/latex/${resumeId}/export/pdf`,
      { latexCode },
      { responseType: 'blob' }
    );
  },
};

export const toolsApi = {
  evaluateAts({ resumeId, resumeImage, jdImage }) {
    const body = buildFormData({
      jdImage,
      resumeId: resumeId || undefined,
      resumeImage: !resumeId ? resumeImage : undefined,
    });
    return apiClient.post('/uploads/evaluate', body);
  },
  enhanceResume({ mode, resumeId, resumeImage, jdImage, targetRole }) {
    const body = buildFormData({
      mode,
      resumeId: resumeId || undefined,
      resumeImage: !resumeId ? resumeImage : undefined,
      jdImage: mode === 'jd-tailored' ? jdImage : undefined,
      targetRole,
    });
    return apiClient.post('/uploads/enhance', body);
  },
  roastResume({ resumeId, resume }) {
    const body = buildFormData({
      resumeId: resumeId || undefined,
      resume: !resumeId ? resume : undefined,
    });
    return apiClient.post('/uploads/roast', body);
  },
  getJob(jobId) {
    return apiClient.get(`/uploads/jobs/${jobId}`);
  },
  getJobStreamUrl(jobId) {
    return `${API_V1_BASE}/uploads/jobs/${jobId}/stream`;
  },
  getHistory(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        cleanParams[key] = value;
      }
    });
    return apiClient.get('/uploads/history', { params: cleanParams });
  },
  getActiveJobs() {
    return apiClient.get('/uploads/active/jobs');
  },
};
