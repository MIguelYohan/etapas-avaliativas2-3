const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3030';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.status === 'error') {
    const message =
      payload?.message ||
      payload?.error ||
      `Erro na requisição (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export const api = {
  // Médicos
  listMedicos: () => request('/medicos').then((r) => r.data || []),
  createMedico: (body) =>
    request('/medicos', { method: 'POST', body: JSON.stringify(body) }),
  updateMedico: (id, body) =>
    request(`/medicos/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMedico: (id) => request(`/medicos/${id}`, { method: 'DELETE' }),

  // Pacientes
  listPacientes: () => request('/pacientes').then((r) => r.data || []),
  createPaciente: (body) =>
    request('/pacientes', { method: 'POST', body: JSON.stringify(body) }),
  updatePaciente: (id, body) =>
    request(`/pacientes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePaciente: (id) => request(`/pacientes/${id}`, { method: 'DELETE' }),

  // Consultas
  listConsultas: () => request('/consultas').then((r) => r.data || []),
  createConsulta: (body) =>
    request('/consultas', { method: 'POST', body: JSON.stringify(body) }),
};

export function formatCpf(cpf = '') {
  const digits = String(cpf).replace(/\D/g, '');
  if (digits.length !== 11) return cpf;
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export function formatDate(value, withTime = false) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date);
}

export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function toDateTimeLocalValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
