// Thin fetch wrapper: adds the JWT, parses JSON, and turns RFC 9457 problem+json into ApiError.

import { tokenStore } from '../auth/tokenStore.js';

export class ApiError extends Error {
  constructor({ status, code, title, detail, errors, traceId }) {
    super(detail || title || `Request failed (${status})`);
    this.status = status;
    this.code = code; // stable backend code, e.g. PDF_PAGE_LIMIT_EXCEEDED
    this.title = title;
    this.errors = errors || []; // field errors for VALIDATION_FAILED
    this.traceId = traceId;
  }
}

let onUnauthorized = () => {};

/** AuthContext registers this so an expired/invalid token logs the user out. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function request(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = { Accept: 'application/json, application/problem+json' };
  const token = auth ? tokenStore.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload = body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, { method, headers, body: payload, signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError({ status: 0, code: 'NETWORK_ERROR', detail: 'Cannot reach the server. Check your connection.' });
  }

  if (response.status === 204) return null;

  const isJson = (response.headers.get('Content-Type') || '').includes('json');
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    if (response.status === 401 && auth) onUnauthorized();
    throw new ApiError({ status: response.status, ...(data || {}) });
  }
  return data;
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
};
