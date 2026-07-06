import type { ContainerOperationResponse, CreateContainerRequest, PlatformOverviewResponse } from '../generated/apiTypes';
import { deleteJson, getJson, postJson } from './httpClient';

export function getPlatformOverview(): Promise<PlatformOverviewResponse> {
  return getJson<PlatformOverviewResponse>('/platform/overview');
}

export function createWorkspaceContainer(
  workspaceId: string,
  request: CreateContainerRequest
): Promise<ContainerOperationResponse> {
  return postJson<CreateContainerRequest, ContainerOperationResponse>(`/workspaces/${workspaceId}/containers`, request);
}

export function startContainer(containerId: string): Promise<ContainerOperationResponse> {
  return postJson<undefined, ContainerOperationResponse>(`/containers/${containerId}/start`);
}

export function stopContainer(containerId: string): Promise<ContainerOperationResponse> {
  return postJson<undefined, ContainerOperationResponse>(`/containers/${containerId}/stop`);
}

export function restartContainer(containerId: string): Promise<ContainerOperationResponse> {
  return postJson<undefined, ContainerOperationResponse>(`/containers/${containerId}/restart`);
}

export function deleteContainer(containerId: string): Promise<ContainerOperationResponse> {
  return deleteJson<ContainerOperationResponse>(`/containers/${containerId}`);
}
