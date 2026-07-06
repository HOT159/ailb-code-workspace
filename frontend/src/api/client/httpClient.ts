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

export async function getJson<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  return requestJson<TResponse>(path, {
    ...init,
    method: init?.method ?? 'GET'
  });
}

export async function postJson<TRequest, TResponse>(path: string, body?: TRequest): Promise<TResponse> {
  return requestJson<TResponse>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json'
    }
  });
}

export async function deleteJson<TResponse>(path: string): Promise<TResponse> {
  return requestJson<TResponse>(path, { method: 'DELETE' });
}

async function requestJson<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...init?.headers
    }
  });

  if (!response.ok) {
    throw new ApiClientError(response.status, await parseErrorResponse(response));
  }

  return response.json() as Promise<TResponse>;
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
