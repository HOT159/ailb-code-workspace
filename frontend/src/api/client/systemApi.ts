import type { SystemStatusResponse } from '../generated/apiTypes';
import { getJson } from './httpClient';

export function getSystemStatus(): Promise<SystemStatusResponse> {
  return getJson<SystemStatusResponse>('/system/status');
}
