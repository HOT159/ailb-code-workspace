import type { AuthSessionResponse, LoginRequest } from '../generated/apiTypes';
import { clearCsrfToken, getJson, postJson } from './httpClient';

export function getCurrentSession(): Promise<AuthSessionResponse> {
  return getJson<AuthSessionResponse>('/auth/me');
}

export function login(request: LoginRequest): Promise<AuthSessionResponse> {
  return postJson<LoginRequest, AuthSessionResponse>('/auth/login', request);
}

export async function logout(): Promise<void> {
  await postJson<undefined, void>('/auth/logout');
  clearCsrfToken();
}
