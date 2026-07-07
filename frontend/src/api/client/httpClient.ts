import type { ErrorResponse } from '../generated/apiTypes';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ErrorResponse['details'];

  constructor(status: number, response: ErrorResponse) {
    super(response.message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = response.code;
    this.details = response.details;
  }
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';
let csrfToken: string | null = null;
let csrfHeaderName = 'X-XSRF-TOKEN';

export async function getJson<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  return requestJson<TResponse>(path, {
    ...init,
    method: init?.method ?? 'GET'
  });
}

export async function postJson<TRequest, TResponse>(path: string, body?: TRequest): Promise<TResponse> {
  const csrf = await getCsrfProtection();
  return requestJson<TResponse>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
      [csrf.headerName]: csrf.token
    }
  });
}

export async function deleteJson<TResponse>(path: string): Promise<TResponse> {
  const csrf = await getCsrfProtection();
  return requestJson<TResponse>(path, {
    method: 'DELETE',
    headers: { [csrf.headerName]: csrf.token }
  });
}

async function requestJson<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...init?.headers
    }
  });

  if (!response.ok) {
    throw new ApiClientError(response.status, await parseErrorResponse(response));
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return response.json() as Promise<TResponse>;
}

async function getCsrfProtection(): Promise<{ token: string; headerName: string }> {
  if (csrfToken) {
    return { token: csrfToken, headerName: csrfHeaderName };
  }

  const response = await fetch(`${apiBaseUrl}/auth/csrf`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) {
    throw new ApiClientError(response.status, await parseErrorResponse(response));
  }
  const payload = (await response.json()) as { token: string; headerName: string };
  csrfToken = payload.token;
  csrfHeaderName = payload.headerName;
  return payload;
}

export function clearCsrfToken(): void {
  csrfToken = null;
  csrfHeaderName = 'X-XSRF-TOKEN';
}

async function parseErrorResponse(response: Response): Promise<ErrorResponse> {
  try {
    return (await response.json()) as ErrorResponse;
  } catch {
    return {
      code: 'NETWORK_ERROR',
      message: '服务暂时不可用'
    };
  }
}
