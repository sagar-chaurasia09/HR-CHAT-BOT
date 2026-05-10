import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';
export const api = axios.create({ baseURL, timeout: 120000 });

export async function analyzeResume({ file, jobDescription, jobTitle }) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('job_description', jobDescription);
  fd.append('job_title', jobTitle || 'Untitled Role');
  const { data } = await api.post('/analyze', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function listAnalyses() {
  const { data } = await api.get('/analyses');
  return data.items;
}

export async function getAnalysis(id) {
  const { data } = await api.get(`/analyses/${id}`);
  return data;
}

export async function leaderboard() {
  const { data } = await api.get('/leaderboard');
  return data.items;
}

export async function override(payload) {
  const { data } = await api.post('/override', payload);
  return data;
}

export function reportUrl(id) {
  return `${baseURL}/analyses/${id}/report`;
}
