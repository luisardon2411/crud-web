// src/api.js
export const API = import.meta.env.VITE_API_URL || 'http://localhost:4500/api';

// --- sesión ---
export function getToken(){ return localStorage.getItem('token') || ''; }
export function getUser(){ try{ return JSON.parse(localStorage.getItem('user')||'null'); }catch{ return null; } }
export function setSession({ token, user }){ if(token) localStorage.setItem('token', token); if(user) localStorage.setItem('user', JSON.stringify(user)); }
export function clearSession(){ localStorage.removeItem('token'); localStorage.removeItem('user'); }

// Base sin /api (para endpoints de seguridad)
export const BASE = API.replace(/\/api$/, '');

// --- helpers ---
function toQuery(obj = {}) {
  const params = new URLSearchParams();
  Object.entries(obj).forEach(([k,v]) => {
    if (v === undefined || v === null || v === '') return;
    if (Array.isArray(v)) v.forEach(x => params.append(k, String(x)));
    else params.append(k, String(v));
  });
  const s = params.toString();
  return s ? `?${s}` : '';
}

async function fetchJSON(url, opts = {}) {
  const t = getToken();
  const headers = {
    Accept: 'application/json',
    ...(opts.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(opts.headers || {})
  };
  if (t) headers.Authorization = `Bearer ${t}`;

  const res = await fetch(url, { ...opts, headers });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { ok:false, message: text }; }

  if (res.status === 401) { clearSession(); }
  if (!res.ok || data?.ok === false) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

// --- auth (fuera de /api) ---
export async function login({ login, password }) {
  const j = await fetchJSON(`${BASE}/seguridad/login`, {
    method: 'POST',
    body: JSON.stringify({ login, password })
  });
  setSession({ token: j.token, user: j.user });
  return j;
}
export async function register({ username, email, nombre, password }) {
  return fetchJSON(`${BASE}/seguridad/registrar`, {
    method: 'POST',
    body: JSON.stringify({ username, email, nombre, password })
  });
}

// --- menú (fuera de /api) ---
export async function fetchMenu(code = 'main'){
  return fetchJSON(`${BASE}/seguridad/menu${toQuery({ code })}`);
}

// --- utilidades API CRUD (sí pasan por /api) ---
const norm = s => encodeURIComponent(String(s || '').toLowerCase());
export function apiBase(module, slug){ return `${API}/${norm(module)}/${norm(slug)}`; }
export function apiUrl(module, slug, path=''){ return `${apiBase(module, slug)}${path}`; }

// __meta del modelo
export async function fetchMeta(module, slug){
  return fetchJSON(apiUrl(module, slug, `/__meta`));
}

// LISTAR
export async function listar(module, slug, query = {}){
  return fetchJSON(apiUrl(module, slug, `/listar${toQuery(query)}`));
}

// BUSCAR por id
export async function buscar(module, slug, id, { withDeleted } = {}){
  const q = toQuery({ withDeleted });
  return fetchJSON(apiUrl(module, slug, `/buscar/${encodeURIComponent(id)}${q}`));
}

// REGISTRAR
export async function registrar(module, slug, payload){
  const body = payload instanceof FormData ? payload : JSON.stringify(payload);
  return fetchJSON(apiUrl(module, slug, `/registrar`), { method: 'POST', body });
}

// MODIFICAR (PUT)
export async function modificar(module, slug, id, payload){
  const body = payload instanceof FormData ? payload : JSON.stringify(payload);
  return fetchJSON(apiUrl(module, slug, `/modificar/${encodeURIComponent(id)}`), { method: 'PUT', body });
}

// MODIFICAR parcial (PATCH)
export async function modificarParcial(module, slug, id, payload){
  const body = payload instanceof FormData ? payload : JSON.stringify(payload);
  return fetchJSON(apiUrl(module, slug, `/modificar/${encodeURIComponent(id)}`), { method: 'PATCH', body });
}

// ELIMINAR
export async function eliminar(module, slug, id){
  return fetchJSON(apiUrl(module, slug, `/eliminar/${encodeURIComponent(id)}`), { method: 'DELETE' });
}

// --- fetch “crudo” manteniendo auth ---
export async function apiFetch(url, opts = {}) {
  const t = getToken();
  const headers = { ...(opts.headers||{}), Accept: 'application/json' };
  if (!(opts.body instanceof FormData)) headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(url, { ...opts, headers });
  if (res.status === 401) clearSession();
  return res;
}
