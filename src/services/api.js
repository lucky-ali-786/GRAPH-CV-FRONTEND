import axios from 'axios';

const TOKEN_STORAGE_KEY = 'graphcv_access_token';
const USER_STORAGE_KEY = 'graphcv_user';
const LEGACY_PENDING_SKILLS_KEY = 'graphcv_pending_latex_skills';

let memoryToken = null;
let unauthorizedHandler = null;
let isHandlingAuthExpiry = false;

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

export function clearAllAuthStorage() {
  memoryToken = null;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(LEGACY_PENDING_SKILLS_KEY);
  } catch {
    void 0;
  }
  try {
    sessionStorage.removeItem(LEGACY_PENDING_SKILLS_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    void 0;
  }
}

export function hasStoredSession() {
  try {
    return Boolean(memoryToken || localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem(USER_STORAGE_KEY));
  } catch {
    return Boolean(memoryToken);
  }
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

export function resetAuthExpiryGuard() {
  isHandlingAuthExpiry = false;
}

export function isAuthExpirySignal(status, message = '', code = '') {
  if (Number(status) === 401) return true;
  const upperCode = String(code || '').toUpperCase();
  if (upperCode === 'TOKEN_EXPIRED' || upperCode === 'JWT_EXPIRED') return true;
  const text = String(message || '').toLowerCase();
  return (
    text.includes('jwt expired') ||
    text.includes('token_expired') ||
    text.includes('token expired')
  );
}

function isAuthEntryUrl(url = '') {
  const path = String(url || '').toLowerCase();
  return path.includes('/users/login') || path.includes('/users/register');
}

export function triggerAuthExpiry({ silent = false } = {}) {
  if (isHandlingAuthExpiry) return;
  isHandlingAuthExpiry = true;
  if (unauthorizedHandler) {
    Promise.resolve(unauthorizedHandler({ silent })).finally(() => {
      setTimeout(() => {
        isHandlingAuthExpiry = false;
      }, 400);
    });
  } else {
    clearAllAuthStorage();
    setTimeout(() => {
      isHandlingAuthExpiry = false;
    }, 400);
  }
}

const rawBase = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:8000' : '')
).trim().replace(/\/+$/, '');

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

async function extractBlobError(blob) {
  if (!blob || typeof blob.text !== 'function') return null;
  try {
    const text = await blob.text();
    return JSON.parse(text);
  } catch {
    return null;
  }
}

apiClient.interceptors.response.use(
  (response) => {
    if (response.config?.responseType === 'blob') {
      return response.data;
    }
    return response.data?.data ?? response.data;
  },
  async (error) => {
    let payload = error?.response?.data ?? null;
    if (payload instanceof Blob) {
      const parsed = await extractBlobError(payload);
      if (parsed) payload = parsed;
    }
    const status = error?.response?.status ?? 0;
    const isClientTimeout = error?.code === 'ECONNABORTED' || String(error?.message || '').toLowerCase().includes('timeout of');
    const code = payload?.code || payload?.errorCode || '';
    const message = isClientTimeout
      ? 'The server took too long to respond while starting your request. Please try again.'
      : payload?.message || payload?.error || error?.message || 'Request failed';
    const requestUrl = error?.config?.url || '';
    const expired = !isAuthEntryUrl(requestUrl) && isAuthExpirySignal(status, message, code);

    const normalized = new Error(message);
    normalized.status = status;
    normalized.code = code;
    normalized.data = payload;
    normalized.isAuthExpired = expired;

    if (expired) {
      const isBootstrapCheck = requestUrl.includes('/users/getcurrentuser');
      const hadSession = hasStoredSession();
      if (!isBootstrapCheck || hadSession) {
        triggerAuthExpiry({ silent: isBootstrapCheck && !hadSession });
      } else {
        clearAllAuthStorage();
      }
    }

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
  register({ name, email, password }) {
    return apiClient.post('/users/register', { name, email, password });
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
  updateProfile({ name }) {
    return apiClient.patch('/users/profile', { name });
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
  importResume(resumeId, options = {}) {
    const body = options?.force ? { force: true } : {};
    return apiClient.post(`/latex/${resumeId}/import`, body);
  },
  getLatex(resumeId) {
    return apiClient.get(`/latex/${resumeId}`);
  },
  saveLatex(resumeId, latexCode) {
    return apiClient.put(`/latex/${resumeId}`, { latexCode });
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
    return apiClient.post('/uploads/evaluate', body, { timeout: 60000 });
  },
  enhanceResume({ mode, resumeId, resumeImage, jdImage, targetRole }) {
    const body = buildFormData({
      mode,
      resumeId: resumeId || undefined,
      resumeImage: !resumeId ? resumeImage : undefined,
      jdImage: mode === 'jd-tailored' ? jdImage : undefined,
      targetRole,
    });
    return apiClient.post('/uploads/enhance', body, { timeout: 60000 });
  },
  roastResume({ resumeId, resume }) {
    const body = buildFormData({
      resumeId: resumeId || undefined,
      resume: !resumeId ? resume : undefined,
    });
    return apiClient.post('/uploads/roast', body, { timeout: 60000 });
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

export const ossApi = {
  getRecommendedIssues() {
    return apiClient.get('/oss/issues');
  },
  loadMoreIssues() {
    return apiClient.post('/oss/issues/more');
  },
};
