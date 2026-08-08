const API_BASE = '/api';

/**
 * Authenticated fetch wrapper
 */
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('cropai_token');
  
  const config = {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  };

  const res = await fetch(`${API_BASE}${endpoint}`, config);
  
  if (res.status === 401) {
    localStorage.removeItem('cropai_token');
    window.location.href = '/';
    throw new Error('Session expired. Please login again.');
  }

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    if (!res.ok) {
      throw new Error(`Server error (${res.status} ${res.statusText})`);
    }
    throw new Error('Invalid response from server.');
  }

  if (!res.ok) {
    throw new Error(data.message || `Server error (${res.status})`);
  }

  return data;
}

// ─── Auth APIs ─────────────────────────────────────
export async function sendOtp(mobile) {
  return apiFetch('/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ mobile })
  });
}

export async function verifyOtp(mobile, otp, name) {
  return apiFetch('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ mobile, otp, name })
  });
}

export async function getProfile() {
  return apiFetch('/auth/profile');
}

// ─── Recommendation APIs ──────────────────────────
export async function getRecommendation(data) {
  return apiFetch('/recommend', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function getRecommendationHistory(limit = 20, offset = 0) {
  return apiFetch(`/recommend/history?limit=${limit}&offset=${offset}`);
}

export async function getAllCrops() {
  return apiFetch('/recommend/crops');
}

// ─── Disease APIs ──────────────────────────────────
export async function detectDisease(cropName, imageFile) {
  const formData = new FormData();
  formData.append('cropName', cropName);
  if (imageFile) formData.append('image', imageFile);
  
  return apiFetch('/disease/detect', {
    method: 'POST',
    body: formData
  });
}

export async function getDiseaseHistory(limit = 20, offset = 0) {
  return apiFetch(`/disease/history?limit=${limit}&offset=${offset}`);
}

export async function getDiseaseList() {
  return apiFetch('/disease/list');
}

// ─── Location APIs ─────────────────────────────────
export async function getStates() {
  return apiFetch('/locations/states');
}

export async function getDistricts(state) {
  return apiFetch(`/locations/districts/${encodeURIComponent(state)}`);
}
