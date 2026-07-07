import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlatformConsolePage } from './PlatformConsolePage';

describe('PlatformConsolePage', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the developer console from platform overview data', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(platformOverviewFixture()));

    render(<PlatformConsolePage />);

    expect(screen.getByText('正在加载平台数据...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: '操作台' })).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: '容器' })).toBeInTheDocument();
    expect(screen.getByText('基础算法平台组')).toBeInTheDocument();
    expect(screen.getByText('jupyter-feature-store')).toBeInTheDocument();
    expect(screen.getByText('信息流')).toBeInTheDocument();
  });

  it('switches to the admin console', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(platformOverviewFixture()));

    render(<PlatformConsolePage />);

    await screen.findByRole('button', { name: '操作台' });
    fireEvent.click(screen.getByRole('button', { name: '控制台' }));

    expect(screen.getByRole('heading', { level: 1, name: '资源' })).toBeInTheDocument();
    expect(screen.getAllByText('节点池').length).toBeGreaterThan(0);
    expect(screen.getByText('gpu-a800')).toBeInTheDocument();
  });

  it('does not expose the admin console to a developer', async () => {
    const fixture = platformOverviewFixture();
    fixture.currentUser.globalRoles = ['Developer'];
    fixture.currentUser.workspaceRoles = [{ workspaceId: 'ws-foundation', role: 'Developer' }];
    fixture.nodePools = [];
    fixture.auditLogs = [];
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(fixture));

    render(<PlatformConsolePage />);

    await screen.findByRole('button', { name: '操作台' });
    expect(screen.queryByRole('button', { name: '控制台' })).not.toBeInTheDocument();
  });

  it('submits a create container request and shows the operation plan', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse(platformOverviewFixture()))
      .mockResolvedValueOnce(jsonResponse({ token: 'csrf-token', headerName: 'X-XSRF-TOKEN' }))
      .mockResolvedValueOnce(
        jsonResponse(
          {
            operationId: 'create-container-001',
            status: 'ACCEPTED',
            message: '开发容器创建请求已接收',
            dryRun: true,
            plannedResources: ['Namespace:ws-foundation', 'StatefulSet:notebook-gpu'],
            acceptedAt: '2026-01-01T00:00:00Z'
          },
          202
        )
      );

    render(<PlatformConsolePage />);

    await screen.findByRole('heading', { name: '容器' });
    fireEvent.click(screen.getByRole('button', { name: '创建开发环境' }));

    await screen.findByText('开发容器创建请求已接收');
    expect(screen.getByText('StatefulSet:notebook-gpu')).toBeInTheDocument();
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/workspaces/ws-foundation/containers',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('shows an error message when overview loading fails', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ code: 'INTERNAL_ERROR', message: '平台数据加载失败' }, 500)
    );

    render(<PlatformConsolePage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('平台数据加载失败');
    });
  });
});

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function platformOverviewFixture() {
  return {
    currentUser: {
      id: 'user-platform-admin',
      displayName: '平台管理员',
      globalRoles: ['PlatformAdmin'],
      workspaceRoles: [{ workspaceId: 'ws-foundation', role: 'WorkspaceAdmin' }]
    },
    metrics: {
      totalWorkspaces: 1,
      runningContainers: 1,
      availableImages: 1,
      gpuNodePools: 1,
      cpuAllocatedCores: 12,
      gpuAllocatedCards: 1,
      auditEventsToday: 1
    },
    workspaces: [
      {
        id: 'ws-foundation',
        name: '基础算法平台组',
        description: '平台试点空间',
        ownerName: '陈明',
        namespace: 'ailb-foundation',
        status: 'Active',
        currentUserRole: 'WorkspaceAdmin',
        quota: { cpuCores: 128, memoryGb: 512, gpuCards: 8, storageGb: 4096, maxContainers: 80 },
        usage: { cpuCores: 32, memoryGb: 128, gpuCards: 1, storageGb: 640, runningContainers: 6 }
      }
    ],
    resourceSpecs: [
      { id: 'gpu-small', name: 'gpu-small', cpuCores: 8, memoryGb: 32, gpuCards: 1, scenario: '模型调试', enabled: true }
    ],
    images: [
      {
        id: 'img-pytorch-241',
        name: 'PyTorch CUDA',
        version: '2.4.1-cuda12.4',
        type: 'BASE',
        registry: 'harbor.internal/ailb/pytorch',
        framework: 'PyTorch',
        cudaVersion: '12.4',
        visibleWorkspaceIds: ['ws-foundation'],
        securityScanned: true
      }
    ],
    containers: [
      {
        id: 'cnt-lab-001',
        name: 'jupyter-feature-store',
        workspaceId: 'ws-foundation',
        ownerId: 'user-platform-admin',
        imageId: 'img-pytorch-241',
        resourceSpecId: 'gpu-small',
        status: 'Running',
        ideUrl: 'https://ide.internal/ailb/cnt-lab-001',
        updatedAt: '2026-01-01T00:00:00Z'
      }
    ],
    nodePools: [
      {
        id: 'np-gpu-a800',
        name: 'gpu-a800',
        clusterName: 'cce-prod-a',
        resourceType: 'GPU',
        totalNodes: 8,
        readyNodes: 7,
        allocatableGpuCards: 32
      }
    ],
    auditLogs: [
      {
        id: 'audit-001',
        actorName: '平台管理员',
        action: 'workspace:create',
        targetType: 'Workspace',
        targetName: '基础算法平台组',
        result: 'SUCCESS',
        occurredAt: '2026-01-01T00:00:00Z'
      }
    ]
  };
}
