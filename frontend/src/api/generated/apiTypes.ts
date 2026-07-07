export interface ErrorDetail {
  field?: string;
  message?: string;
}

export interface ErrorResponse {
  code: string;
  message: string;
  details?: ErrorDetail[];
  timestamp?: string;
}

export interface SystemStatusResponse {
  service: string;
  status: string;
  timestamp: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthSessionResponse {
  userId: string;
  displayName: string;
  globalRoles: string[];
  expiresAt?: string | null;
}

export interface CsrfTokenResponse {
  token: string;
  headerName: string;
}

export interface PlatformOverviewResponse {
  currentUser: CurrentUserResponse;
  metrics: PlatformMetricsResponse;
  workspaces: WorkspaceSummaryResponse[];
  resourceSpecs: ResourceSpecResponse[];
  images: ImageSummaryResponse[];
  containers: ContainerInstanceResponse[];
  nodePools: NodePoolResponse[];
  auditLogs: AuditLogResponse[];
}

export interface CurrentUserResponse {
  id: string;
  displayName: string;
  globalRoles: string[];
  workspaceRoles: WorkspaceRoleResponse[];
}

export interface WorkspaceRoleResponse {
  workspaceId: string;
  role: string;
}

export interface PlatformMetricsResponse {
  totalWorkspaces: number;
  runningContainers: number;
  availableImages: number;
  gpuNodePools: number;
  cpuAllocatedCores: number;
  gpuAllocatedCards: number;
  auditEventsToday: number;
}

export interface WorkspaceSummaryResponse {
  id: string;
  name: string;
  description: string;
  ownerName: string;
  namespace: string;
  status: string;
  currentUserRole: string;
  quota: WorkspaceQuotaResponse;
  usage: WorkspaceUsageResponse;
}

export interface WorkspaceQuotaResponse {
  cpuCores: number;
  memoryGb: number;
  gpuCards: number;
  storageGb: number;
  maxContainers: number;
}

export interface WorkspaceUsageResponse {
  cpuCores: number;
  memoryGb: number;
  gpuCards: number;
  storageGb: number;
  runningContainers: number;
}

export interface ResourceSpecResponse {
  id: string;
  name: string;
  cpuCores: number;
  memoryGb: number;
  gpuCards: number;
  scenario: string;
  enabled: boolean;
}

export interface ImageSummaryResponse {
  id: string;
  name: string;
  version: string;
  type: string;
  registry: string;
  framework: string;
  cudaVersion?: string | null;
  visibleWorkspaceIds: string[];
  securityScanned: boolean;
}

export interface ContainerInstanceResponse {
  id: string;
  name: string;
  workspaceId: string;
  ownerId: string;
  imageId: string;
  resourceSpecId: string;
  status: string;
  ideUrl?: string | null;
  updatedAt: string;
}

export interface NodePoolResponse {
  id: string;
  name: string;
  clusterName: string;
  resourceType: string;
  totalNodes: number;
  readyNodes: number;
  allocatableGpuCards: number;
}

export interface AuditLogResponse {
  id: string;
  actorName: string;
  action: string;
  targetType: string;
  targetName: string;
  result: string;
  occurredAt: string;
}

export interface CreateContainerRequest {
  name: string;
  imageId: string;
  resourceSpecId: string;
  storageVolumeId?: string;
}

export interface ContainerOperationResponse {
  operationId: string;
  status: string;
  message: string;
  dryRun: boolean;
  plannedResources: string[];
  acceptedAt: string;
}
