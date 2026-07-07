import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Button,
  Card,
  Descriptions,
  Empty,
  Form,
  Input,
  Layout,
  Menu,
  Progress,
  Result,
  Select,
  Space,
  Spin,
  Statistic,
  Table,
  Timeline,
  Tooltip,
  Typography
} from 'antd';
import {
  AlertOutlined,
  ApiOutlined,
  AppstoreOutlined,
  AuditOutlined,
  BellOutlined,
  CloudServerOutlined,
  ClusterOutlined,
  CodeSandboxOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  DeleteOutlined,
  ExportOutlined,
  HeartOutlined,
  LineChartOutlined,
  LinkOutlined,
  LogoutOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
  UserSwitchOutlined
} from '@ant-design/icons';
import {
  createWorkspaceContainer,
  deleteContainer,
  getPlatformOverview,
  restartContainer,
  startContainer,
  stopContainer
} from '../api/client/platformApi';
import type {
  AuditLogResponse,
  ContainerInstanceResponse,
  ContainerOperationResponse,
  ImageSummaryResponse,
  PlatformOverviewResponse,
  ResourceSpecResponse,
  WorkspaceSummaryResponse
} from '../api/generated/apiTypes';
import { StatusBadge } from '../components/StatusBadge';
import { ApiClientError } from '../api/client/httpClient';

const { Header, Content, Sider } = Layout;
const { Text, Title } = Typography;

type PageMode = 'studio' | 'console';
type StudioMenu = 'images' | 'data' | 'containers' | 'workspaceMonitoring' | 'alerts';
type ConsoleMenu = 'resources' | 'audit' | 'globalMonitoring' | 'workspaceManagement' | 'userRoles';
type ContainerCommand = 'start' | 'stop' | 'restart' | 'delete';

type LoadState =
  | { kind: 'loading' }
  | { kind: 'ready'; data: PlatformOverviewResponse }
  | { kind: 'error'; message: string };

interface CreateContainerFormState {
  name: string;
  imageId: string;
  resourceSpecId: string;
  storageVolumeId?: string;
}

const studioMenus: Array<{ id: StudioMenu; label: string; detail: string }> = [
  { id: 'images', label: '镜像', detail: '基础镜像与空间镜像' },
  { id: 'data', label: '数据', detail: '个人、共享和数据集挂载' },
  { id: 'containers', label: '容器', detail: '开发环境生命周期' },
  { id: 'workspaceMonitoring', label: '工作空间监控', detail: '配额和资源用量' },
  { id: 'alerts', label: '告警', detail: '异常容器和配额风险' }
];

const consoleMenus: Array<{ id: ConsoleMenu; label: string; detail: string }> = [
  { id: 'resources', label: '资源', detail: '节点池、规格和 GPU' },
  { id: 'audit', label: '审计', detail: '平台操作追踪' },
  { id: 'globalMonitoring', label: '全局监控', detail: '平台运行指标' },
  { id: 'workspaceManagement', label: '工作空间管理', detail: '空间治理与配额' },
  { id: 'userRoles', label: '用户角色管理', detail: 'RBAC 与作用域' }
];

interface PlatformConsolePageProps {
  onLogout?: () => Promise<void>;
  onAuthenticationRequired?: () => void;
}

export function PlatformConsolePage({ onLogout, onAuthenticationRequired }: PlatformConsolePageProps = {}) {
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [pageMode, setPageMode] = useState<PageMode>('studio');
  const [studioMenu, setStudioMenu] = useState<StudioMenu>('containers');
  const [consoleMenu, setConsoleMenu] = useState<ConsoleMenu>('resources');
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>('');
  const [operation, setOperation] = useState<ContainerOperationResponse | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getPlatformOverview()
      .then((data) => {
        if (!active) {
          return;
        }
        setState({ kind: 'ready', data });
        setSelectedWorkspaceId((current) => current || data.workspaces[0]?.id || '');
      })
      .catch((error: unknown) => {
        if (active) {
          if (error instanceof ApiClientError && error.status === 401) {
            onAuthenticationRequired?.();
            return;
          }
          const message = error instanceof Error ? error.message : '平台数据加载失败';
          setState({ kind: 'error', message });
        }
      });

    return () => {
      active = false;
    };
  }, [onAuthenticationRequired]);

  if (state.kind === 'loading') {
    return <LoadingState />;
  }

  if (state.kind === 'error') {
    return <ErrorState message={state.message} />;
  }

  const isPlatformAdmin = state.data.currentUser.globalRoles.includes('PlatformAdmin');
  const effectivePageMode = pageMode === 'console' && !isPlatformAdmin ? 'studio' : pageMode;
  const selectedWorkspace =
    state.data.workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ?? state.data.workspaces[0];
  const workspaceContainers = state.data.containers.filter(
    (container) => container.workspaceId === selectedWorkspace?.id
  );
  const workspaceImages = state.data.images.filter(
    (image) => selectedWorkspace && image.visibleWorkspaceIds.includes(selectedWorkspace.id)
  );

  return (
    <Layout className="aiStudioShell">
      <GlobalTopNav
        data={state.data}
        pageMode={effectivePageMode}
        isPlatformAdmin={isPlatformAdmin}
        selectedWorkspaceId={selectedWorkspace?.id ?? ''}
        onPageModeChange={setPageMode}
        onWorkspaceChange={setSelectedWorkspaceId}
        onLogout={onLogout}
      />

      <Layout className="threeColumnLayout">
        <SideNavigation
          pageMode={effectivePageMode}
          studioMenu={studioMenu}
          consoleMenu={consoleMenu}
          onStudioMenuChange={setStudioMenu}
          onConsoleMenuChange={setConsoleMenu}
        />

        <Content className="mainWorkspace">
          <WorkspaceHeader
            pageMode={effectivePageMode}
            studioMenu={studioMenu}
            consoleMenu={consoleMenu}
            selectedWorkspace={selectedWorkspace}
          />

          {effectivePageMode === 'studio' ? (
            <StudioMainContent
              activeMenu={studioMenu}
              selectedWorkspace={selectedWorkspace}
              containers={workspaceContainers}
              images={workspaceImages}
              resourceSpecs={state.data.resourceSpecs}
              operation={operation}
              operationError={operationError}
              pendingAction={pendingAction}
              onCreateContainer={async (request) => {
                if (!selectedWorkspace) {
                  return;
                }
                await runOperation('create', () => createWorkspaceContainer(selectedWorkspace.id, request));
              }}
              onContainerCommand={async (containerId, command) => {
                await runOperation(`${command}-${containerId}`, () => runContainerCommand(containerId, command));
              }}
            />
          ) : (
            <ConsoleMainContent
              activeMenu={consoleMenu}
              data={state.data}
              selectedWorkspace={selectedWorkspace}
            />
          )}
        </Content>

        <RightInfoFeed data={state.data} selectedWorkspace={selectedWorkspace} />
      </Layout>
    </Layout>
  );

  async function runOperation(action: string, operationFactory: () => Promise<ContainerOperationResponse>) {
    setPendingAction(action);
    setOperationError(null);
    try {
      setOperation(await operationFactory());
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        onAuthenticationRequired?.();
        return;
      }
      setOperationError(error instanceof Error ? error.message : '操作提交失败');
    } finally {
      setPendingAction(null);
    }
  }
}

function LoadingState() {
  return (
    <Layout className="centerState" aria-live="polite">
      <Spin size="large" description="正在加载平台数据...">
        <div className="loadingCanvas" />
      </Spin>
    </Layout>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <Layout className="centerState" role="alert">
      <Result status="error" title="平台数据加载失败" subTitle={message} />
    </Layout>
  );
}

interface GlobalTopNavProps {
  data: PlatformOverviewResponse;
  pageMode: PageMode;
  isPlatformAdmin: boolean;
  selectedWorkspaceId: string;
  onPageModeChange: (pageMode: PageMode) => void;
  onWorkspaceChange: (workspaceId: string) => void;
  onLogout?: () => Promise<void>;
}

function GlobalTopNav({
  data,
  pageMode,
  isPlatformAdmin,
  selectedWorkspaceId,
  onPageModeChange,
  onWorkspaceChange,
  onLogout
}: GlobalTopNavProps) {
  return (
    <Header className="globalTopNav">
      <div className="productIdentity">
        <span className="brandMark">AI</span>
        <div>
          <strong>AILB AIStudio</strong>
          <span>企业级 AI 在线开发平台</span>
        </div>
      </div>

      <nav className="globalPageTabs" aria-label="全局页面">
        <Button
          aria-label="操作台"
          type={pageMode === 'studio' ? 'primary' : 'text'}
          className="pageTab"
          icon={<AppstoreOutlined />}
          onClick={() => onPageModeChange('studio')}
        >
          操作台
        </Button>
        {isPlatformAdmin && (
          <Button
            aria-label="控制台"
            type={pageMode === 'console' ? 'primary' : 'text'}
            className="pageTab"
            icon={<DashboardOutlined />}
            onClick={() => onPageModeChange('console')}
          >
            控制台
          </Button>
        )}
      </nav>

      <div className="topNavActions">
        <div className="workspaceSwitcher">
          <Text type="secondary">工作空间</Text>
          <Select
            aria-label="全局工作空间切换"
            value={selectedWorkspaceId}
            onChange={onWorkspaceChange}
            options={data.workspaces.map((workspace) => ({ value: workspace.id, label: workspace.name }))}
          />
        </div>
        <Tooltip title="查看 API 服务状态">
          <Button type="text" icon={<ApiOutlined />} href="/api/system/status">
            API 状态
          </Button>
        </Tooltip>
        <Tooltip title="查看服务健康检查">
          <Button type="text" icon={<HeartOutlined />} href="/actuator/health">
            健康检查
          </Button>
        </Tooltip>
        <div className="userEntry" aria-label="用户入口">
          <Avatar size={36}>{data.currentUser.displayName.slice(0, 1)}</Avatar>
          <div>
            <strong>{data.currentUser.displayName}</strong>
            <span>{data.currentUser.globalRoles.join(', ') || 'Developer'}</span>
          </div>
        </div>
        {onLogout && (
          <Tooltip title="退出当前账号">
            <Button aria-label="退出登录" type="text" icon={<LogoutOutlined />} onClick={() => void onLogout()} />
          </Tooltip>
        )}
      </div>
    </Header>
  );
}

interface SideNavigationProps {
  pageMode: PageMode;
  studioMenu: StudioMenu;
  consoleMenu: ConsoleMenu;
  onStudioMenuChange: (menu: StudioMenu) => void;
  onConsoleMenuChange: (menu: ConsoleMenu) => void;
}

function SideNavigation({
  pageMode,
  studioMenu,
  consoleMenu,
  onStudioMenuChange,
  onConsoleMenuChange
}: SideNavigationProps) {
  const menus = pageMode === 'studio' ? studioMenus : consoleMenus;
  const activeMenu = pageMode === 'studio' ? studioMenu : consoleMenu;
  const studioIcons = [<AppstoreOutlined />, <DatabaseOutlined />, <CodeSandboxOutlined />, <LineChartOutlined />, <AlertOutlined />];
  const consoleIcons = [<ClusterOutlined />, <AuditOutlined />, <DashboardOutlined />, <TeamOutlined />, <UserSwitchOutlined />];
  const icons = pageMode === 'studio' ? studioIcons : consoleIcons;

  return (
    <Sider width={248} className="sideNav" aria-label={pageMode === 'studio' ? '操作台功能菜单' : '控制台功能菜单'}>
      <div className="navSectionTitle">
        <strong>{pageMode === 'studio' ? '操作台' : '控制台'}</strong>
        <span>{pageMode === 'studio' ? '研发日常入口' : '平台治理入口'}</span>
      </div>
      <Menu
        mode="inline"
        theme="dark"
        selectedKeys={[activeMenu]}
        items={menus.map((menu, index) => ({
          key: menu.id,
          icon: icons[index],
          label: menu.label,
          title: menu.detail
        }))}
        onClick={({ key }) => {
          if (pageMode === 'studio') {
            onStudioMenuChange(key as StudioMenu);
          } else {
            onConsoleMenuChange(key as ConsoleMenu);
          }
        }}
      />
      <div className="sideNavFooter">
        <CloudServerOutlined />
        <span>Platform services online</span>
      </div>
    </Sider>
  );
}

interface WorkspaceHeaderProps {
  pageMode: PageMode;
  studioMenu: StudioMenu;
  consoleMenu: ConsoleMenu;
  selectedWorkspace?: WorkspaceSummaryResponse;
}

function WorkspaceHeader({ pageMode, studioMenu, consoleMenu, selectedWorkspace }: WorkspaceHeaderProps) {
  const activeLabel =
    pageMode === 'studio'
      ? studioMenus.find((menu) => menu.id === studioMenu)?.label
      : consoleMenus.find((menu) => menu.id === consoleMenu)?.label;

  return (
    <Card className="workspaceHeader" variant="borderless">
      <div>
        <Text className="eyebrow">{pageMode === 'studio' ? 'Developer Studio' : 'Admin Console'}</Text>
        <Title level={1}>{activeLabel}</Title>
        <Text type="secondary">
          {selectedWorkspace
            ? `${selectedWorkspace.name} · ${selectedWorkspace.namespace} · ${selectedWorkspace.currentUserRole}`
            : '选择工作空间后查看资源和运行状态'}
        </Text>
      </div>
      {selectedWorkspace && <StatusBadge status={selectedWorkspace.status} />}
    </Card>
  );
}

interface StudioMainContentProps {
  activeMenu: StudioMenu;
  selectedWorkspace?: WorkspaceSummaryResponse;
  containers: ContainerInstanceResponse[];
  images: ImageSummaryResponse[];
  resourceSpecs: ResourceSpecResponse[];
  operation: ContainerOperationResponse | null;
  operationError: string | null;
  pendingAction: string | null;
  onCreateContainer: (request: CreateContainerFormState) => Promise<void>;
  onContainerCommand: (containerId: string, command: ContainerCommand) => Promise<void>;
}

function StudioMainContent(props: StudioMainContentProps) {
  if (props.activeMenu === 'images') {
    return <ImagesView images={props.images} />;
  }
  if (props.activeMenu === 'data') {
    return <DataView selectedWorkspace={props.selectedWorkspace} />;
  }
  if (props.activeMenu === 'workspaceMonitoring') {
    return <WorkspaceMonitoringView selectedWorkspace={props.selectedWorkspace} containers={props.containers} />;
  }
  if (props.activeMenu === 'alerts') {
    return <AlertsView containers={props.containers} selectedWorkspace={props.selectedWorkspace} />;
  }
  return <ContainersView {...props} />;
}

function ImagesView({ images }: { images: ImageSummaryResponse[] }) {
  return (
    <Card
      className="panel"
      title={<PanelTitle id="images-title" title="可用镜像" description="按工作空间可见范围过滤基础镜像、空间镜像和安全扫描状态。" />}
    >
      <div className="resourceGrid">
        {images.map((image) => (
          <Card
            className="resourceTile"
            key={image.id}
            size="small"
            title={<span>{image.name}<Text type="secondary"> {image.version}</Text></span>}
            extra={<StatusBadge status={image.securityScanned ? '扫描通过' : '待扫描'} />}
          >
            <Descriptions
              size="small"
              column={2}
              items={[
                { key: 'type', label: '类型', children: image.type },
                { key: 'framework', label: '框架', children: image.framework },
                { key: 'cuda', label: 'CUDA', children: image.cudaVersion ?? 'CPU' },
                { key: 'registry', label: '仓库', children: image.registry, span: 2 }
              ]}
            />
          </Card>
        ))}
      </div>
    </Card>
  );
}

function DataView({ selectedWorkspace }: { selectedWorkspace?: WorkspaceSummaryResponse }) {
  const storageItems = [
    { name: '个人 Home 目录', type: '个人存储', lifecycle: '跟随用户身份', capacity: '500G' },
    { name: 'workspace-share', type: '空间共享', lifecycle: '跟随工作空间', capacity: '2T' },
    { name: 'datasets-readonly', type: '数据集挂载', lifecycle: '只读挂载', capacity: '8T' }
  ];

  return (
    <Card
      className="panel"
      title={
        <PanelTitle
          id="data-title"
          title="数据与存储"
          description={`${selectedWorkspace?.name ?? '当前工作空间'} 的个人存储、共享存储和数据集挂载策略。`}
        />
      }
    >
      <Table
        rowKey="name"
        pagination={false}
        dataSource={storageItems}
        columns={[
          { title: '名称', dataIndex: 'name', render: (value: string) => <Text strong>{value}</Text> },
          { title: '类型', dataIndex: 'type' },
          { title: '生命周期', dataIndex: 'lifecycle' },
          { title: '容量', dataIndex: 'capacity' }
        ]}
      />
    </Card>
  );
}

function ContainersView({
  containers,
  images,
  resourceSpecs,
  operation,
  operationError,
  pendingAction,
  onCreateContainer,
  onContainerCommand
}: StudioMainContentProps) {
  const enabledSpecs = useMemo(() => resourceSpecs.filter((spec) => spec.enabled), [resourceSpecs]);
  const [formState, setFormState] = useState<CreateContainerFormState>({
    name: 'notebook-gpu',
    imageId: '',
    resourceSpecId: '',
    storageVolumeId: 'personal-home'
  });

  useEffect(() => {
    setFormState((current) => ({
      ...current,
      imageId: current.imageId || images[0]?.id || '',
      resourceSpecId: current.resourceSpecId || enabledSpecs[0]?.id || ''
    }));
  }, [enabledSpecs, images]);

  return (
    <Card
      className="panel"
      title={
        <PanelTitle
          id="containers-title"
          title="开发容器"
          description="创建、启动、停止、重启和删除个人开发容器。当前操作会返回 CCE dry-run 编排计划。"
        />
      }
    >
      <Form
        className="createForm"
        layout="vertical"
        onFinish={() => void onCreateContainer(formState)}
      >
        <Form.Item label="名称" required>
          <Input
            value={formState.name}
            onChange={(event) => setFormState({ ...formState, name: event.target.value })}
            placeholder="输入开发环境名称"
          />
        </Form.Item>
        <Form.Item label="镜像" required>
          <Select
            value={formState.imageId}
            onChange={(imageId) => setFormState({ ...formState, imageId })}
            options={images.map((image) => ({ value: image.id, label: `${image.name} ${image.version}` }))}
          />
        </Form.Item>
        <Form.Item label="规格" required>
          <Select
            value={formState.resourceSpecId}
            onChange={(resourceSpecId) => setFormState({ ...formState, resourceSpecId })}
            options={enabledSpecs.map((spec) => ({ value: spec.id, label: spec.name }))}
          />
        </Form.Item>
        <Button aria-label="创建开发环境" type="primary" htmlType="submit" icon={<PlusOutlined />} loading={pendingAction === 'create'}>
          {pendingAction === 'create' ? '提交中' : '创建开发环境'}
        </Button>
      </Form>
      <OperationResult operation={operation} error={operationError} />
      <ContainerList containers={containers} pendingAction={pendingAction} onContainerCommand={onContainerCommand} />
    </Card>
  );
}

function WorkspaceMonitoringView({
  selectedWorkspace,
  containers
}: {
  selectedWorkspace?: WorkspaceSummaryResponse;
  containers: ContainerInstanceResponse[];
}) {
  if (!selectedWorkspace) {
    return <EmptyPanel title="工作空间监控" description="请选择工作空间。" />;
  }

  const quotaItems = [
    ['CPU', selectedWorkspace.usage.cpuCores, selectedWorkspace.quota.cpuCores, 'C'],
    ['内存', selectedWorkspace.usage.memoryGb, selectedWorkspace.quota.memoryGb, 'G'],
    ['GPU', selectedWorkspace.usage.gpuCards, selectedWorkspace.quota.gpuCards, '卡'],
    ['存储', selectedWorkspace.usage.storageGb, selectedWorkspace.quota.storageGb, 'G'],
    ['容器', selectedWorkspace.usage.runningContainers, selectedWorkspace.quota.maxContainers, '个']
  ] as const;

  return (
    <Card
      className="panel"
      title={<PanelTitle id="workspace-monitoring-title" title="工作空间监控" description="查看当前空间的资源配额、用量和容器运行概况。" />}
    >
      <div className="quotaGrid">
        {quotaItems.map(([label, used, total, unit]) => (
          <QuotaMeter key={label} label={label} used={Number(used)} total={Number(total)} unit={unit} />
        ))}
      </div>
      <div className="summaryBand">
        <span>运行中 {containers.filter((container) => container.status === 'Running').length}</span>
        <span>停止 {containers.filter((container) => container.status === 'Stopped').length}</span>
        <span>异常 {containers.filter((container) => container.status === 'Failed').length}</span>
      </div>
    </Card>
  );
}

function AlertsView({
  containers,
  selectedWorkspace
}: {
  containers: ContainerInstanceResponse[];
  selectedWorkspace?: WorkspaceSummaryResponse;
}) {
  const failedContainers = containers.filter((container) => container.status === 'Failed');
  const storagePercent = selectedWorkspace
    ? Math.round((selectedWorkspace.usage.storageGb / selectedWorkspace.quota.storageGb) * 100)
    : 0;

  return (
    <Card
      className="panel"
      title={<PanelTitle id="alerts-title" title="告警" description="聚合容器异常、配额风险和运维待处理事项。" />}
    >
      <div className="alertList">
        {failedContainers.map((container) => (
          <Alert key={container.id} type="error" showIcon title="容器启动失败" description={`${container.name} 需要查看事件和镜像拉取状态。`} />
        ))}
        <Alert
          type={storagePercent > 80 ? 'warning' : 'success'}
          showIcon
          title={`存储用量 ${storagePercent}%`}
          description={storagePercent > 80 ? '接近空间配额上限' : '当前处于健康区间'}
        />
      </div>
    </Card>
  );
}

interface ConsoleMainContentProps {
  activeMenu: ConsoleMenu;
  data: PlatformOverviewResponse;
  selectedWorkspace?: WorkspaceSummaryResponse;
}

function ConsoleMainContent({ activeMenu, data, selectedWorkspace }: ConsoleMainContentProps) {
  if (activeMenu === 'audit') {
    return <AuditView auditLogs={data.auditLogs} />;
  }
  if (activeMenu === 'globalMonitoring') {
    return <GlobalMonitoringView data={data} />;
  }
  if (activeMenu === 'workspaceManagement') {
    return <WorkspaceManagementView workspaces={data.workspaces} />;
  }
  if (activeMenu === 'userRoles') {
    return <UserRolesView data={data} selectedWorkspace={selectedWorkspace} />;
  }
  return <ResourcesView data={data} />;
}

function ResourcesView({ data }: { data: PlatformOverviewResponse }) {
  return (
    <Card
      className="panel"
      title={<PanelTitle id="resources-title" title="资源" description="统一管理 CCE 节点池、标准资源规格和 GPU 资源供给。" />}
    >
      <div className="metricGrid compactMetrics">
        <MetricItem label="节点池" value={data.nodePools.length} />
        <MetricItem label="GPU 节点池" value={data.metrics.gpuNodePools} />
        <MetricItem label="资源规格" value={data.resourceSpecs.length} />
        <MetricItem label="已分配 GPU" value={`${data.metrics.gpuAllocatedCards} 卡`} />
      </div>
      <div className="splitGrid">
        <Table
          rowKey="id"
          pagination={false}
          size="small"
          dataSource={data.nodePools}
          columns={[
            { title: '节点池', dataIndex: 'name', render: (value: string) => <Text strong>{value}</Text> },
            { title: '集群', dataIndex: 'clusterName' },
            { title: '类型', dataIndex: 'resourceType' },
            { title: '就绪', render: (_, row) => `${row.readyNodes}/${row.totalNodes}` },
            { title: 'GPU', dataIndex: 'allocatableGpuCards' }
          ]}
        />
        <Space orientation="vertical" size={0} className="compactList">
          {data.resourceSpecs.map((spec) => (
            <div className="compactItem" key={spec.id}>
              <Text strong>{spec.name}</Text>
              <Text type="secondary">{spec.cpuCores}C / {spec.memoryGb}G / {spec.gpuCards} GPU · {spec.scenario}</Text>
            </div>
          ))}
        </Space>
      </div>
    </Card>
  );
}

function AuditView({ auditLogs }: { auditLogs: AuditLogResponse[] }) {
  return (
    <Card className="panel" title={<PanelTitle id="audit-title" title="审计" description="记录敏感操作、资源变更和失败事件。" />}>
      <Timeline
        items={auditLogs.map((auditLog) => ({
          color: auditLog.result === 'SUCCESS' ? 'green' : 'red',
          children: (
            <div className="timelineItem">
              <Text strong>{auditLog.action}</Text>
              <Text type="secondary">{auditLog.actorName} · {auditLog.targetType} · {auditLog.targetName}</Text>
              <Text type="secondary">{auditLog.result} · {formatDateTime(auditLog.occurredAt)}</Text>
            </div>
          )
        }))}
      />
    </Card>
  );
}

function GlobalMonitoringView({ data }: { data: PlatformOverviewResponse }) {
  return (
    <Card
      className="panel"
      title={<PanelTitle id="global-monitoring-title" title="全局监控" description="平台运行、资源用量和关键链路监控。" />}
    >
      <div className="metricGrid compactMetrics">
        <MetricItem label="工作空间" value={data.metrics.totalWorkspaces} />
        <MetricItem label="运行容器" value={data.metrics.runningContainers} />
        <MetricItem label="可用镜像" value={data.metrics.availableImages} />
        <MetricItem label="今日审计" value={data.metrics.auditEventsToday} />
      </div>
      <div className="healthMatrix">
        <div>
          <strong>API 请求</strong>
          <StatusBadge status="Healthy" />
        </div>
        <div>
          <strong>CCE 连接</strong>
          <StatusBadge status="Dry-run" />
        </div>
        <div>
          <strong>镜像仓库</strong>
          <StatusBadge status="Healthy" />
        </div>
      </div>
    </Card>
  );
}

function WorkspaceManagementView({ workspaces }: { workspaces: WorkspaceSummaryResponse[] }) {
  return (
    <Card
      className="panel"
      title={<PanelTitle id="workspace-management-title" title="工作空间管理" description="平台管理员维护空间、配额和 Namespace 映射。" />}
    >
      <Table
        rowKey="id"
        pagination={false}
        dataSource={workspaces}
        columns={[
          { title: '名称', dataIndex: 'name', render: (value: string) => <Text strong>{value}</Text> },
          { title: '负责人', dataIndex: 'ownerName' },
          { title: 'Namespace', dataIndex: 'namespace' },
          { title: 'CPU', render: (_, row) => `${row.usage.cpuCores}/${row.quota.cpuCores}` },
          { title: 'GPU', render: (_, row) => `${row.usage.gpuCards}/${row.quota.gpuCards}` },
          { title: '状态', render: (_, row) => <StatusBadge status={row.status} /> }
        ]}
      />
    </Card>
  );
}

function UserRolesView({
  data,
  selectedWorkspace
}: {
  data: PlatformOverviewResponse;
  selectedWorkspace?: WorkspaceSummaryResponse;
}) {
  return (
    <Card
      className="panel"
      title={<PanelTitle id="user-roles-title" title="用户角色管理" description="V1 内置 RBAC：全局角色与工作空间角色分离。" />}
    >
      <div className="splitGrid">
        <Card className="roleCard" size="small" title="当前用户">
          <Title level={4}>{data.currentUser.displayName}</Title>
          <Text type="secondary">{data.currentUser.id}</Text>
          <StatusBadge status={data.currentUser.globalRoles[0] ?? 'Developer'} />
        </Card>
        <Space orientation="vertical" size={0} className="compactList">
          {(selectedWorkspace ? data.currentUser.workspaceRoles.filter((role) => role.workspaceId === selectedWorkspace.id) : data.currentUser.workspaceRoles).map((role) => (
            <div className="compactItem" key={`${role.workspaceId}-${role.role}`}>
              <Text strong>{role.workspaceId}</Text>
              <Text type="secondary">{role.role} · workspace scope</Text>
            </div>
          ))}
        </Space>
      </div>
    </Card>
  );
}

function RightInfoFeed({
  data,
  selectedWorkspace
}: {
  data: PlatformOverviewResponse;
  selectedWorkspace?: WorkspaceSummaryResponse;
}) {
  const workspaceContainers = data.containers.filter((container) => container.workspaceId === selectedWorkspace?.id);
  const failedContainers = workspaceContainers.filter((container) => container.status === 'Failed');

  return (
    <Sider width={320} theme="light" className="infoFeed" aria-label="信息流">
      <div className="feedHeader">
        <div className="feedTitleIcon"><BellOutlined /></div>
        <div>
          <Title level={4}>信息流</Title>
          <Text type="secondary">{selectedWorkspace?.name ?? '全局'} 的运行动态和待处理事项。</Text>
        </div>
      </div>
      <section className="feedSection">
        <Text strong>告警</Text>
        {failedContainers.length > 0 ? (
          failedContainers.map((container) => (
            <Alert key={container.id} className="feedItem" type="error" showIcon title={container.name} description="容器状态异常，需要查看事件。" />
          ))
        ) : (
          <Alert className="feedItem" type="success" showIcon title="运行状态正常" description="当前工作空间未发现失败容器。" />
        )}
      </section>

      <section className="feedSection">
        <Text strong>最近审计</Text>
        <Space orientation="vertical" size={0} className="feedAuditList">
          {data.auditLogs.map((auditLog) => (
            <div className="feedAuditItem" key={auditLog.id}>
              <Text strong>{auditLog.action}</Text>
              <Text type="secondary">{auditLog.actorName} · {formatDateTime(auditLog.occurredAt)}</Text>
            </div>
          ))}
        </Space>
      </section>

      <section className="feedSection">
        <Text strong>快捷链接</Text>
        <Space orientation="vertical" className="feedLinks">
          <Button block icon={<LinkOutlined />} href="/api/platform/overview">平台概览 API</Button>
          <Button block icon={<ApiOutlined />} href="/api/system/status">系统状态 API</Button>
        </Space>
      </section>
    </Sider>
  );
}

function ContainerList({
  containers,
  pendingAction,
  onContainerCommand
}: {
  containers: ContainerInstanceResponse[];
  pendingAction: string | null;
  onContainerCommand: (containerId: string, command: ContainerCommand) => Promise<void>;
}) {
  return (
    <Space orientation="vertical" size={8} className="containerList">
      {containers.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无开发容器" />
      ) : (
        containers.map((container) => (
          <Card className="containerRow" size="small" key={container.id}>
            <div className="containerMeta">
              <Avatar shape="square" icon={<CodeSandboxOutlined />} />
              <div>
                <Space><Text strong>{container.name}</Text><StatusBadge status={container.status} /></Space>
                <Text type="secondary">{container.resourceSpecId} · 更新于 {formatDateTime(container.updatedAt)}</Text>
              </div>
            </div>
            <Space wrap size={2} className="rowActions">
              <Button type="text" icon={<PlayCircleOutlined />} loading={pendingAction === `start-${container.id}`} onClick={() => void onContainerCommand(container.id, 'start')}>启动</Button>
              <Button type="text" icon={<PauseCircleOutlined />} loading={pendingAction === `stop-${container.id}`} onClick={() => void onContainerCommand(container.id, 'stop')}>停止</Button>
              <Button type="text" icon={<ReloadOutlined />} loading={pendingAction === `restart-${container.id}`} onClick={() => void onContainerCommand(container.id, 'restart')}>重启</Button>
              <Button type="text" danger icon={<DeleteOutlined />} loading={pendingAction === `delete-${container.id}`} onClick={() => void onContainerCommand(container.id, 'delete')}>删除</Button>
              <Button type="primary" ghost icon={<ExportOutlined />} href={container.ideUrl ?? '#'} disabled={!container.ideUrl}>进入</Button>
            </Space>
          </Card>
        ))
      )}
    </Space>
  );
}

function OperationResult({
  operation,
  error
}: {
  operation: ContainerOperationResponse | null;
  error: string | null;
}) {
  if (error) {
    return <Alert role="alert" className="operationResult" type="error" showIcon title="操作提交失败" description={error} />;
  }

  if (!operation) {
    return null;
  }

  return (
    <Alert
      className="operationResult"
      type="success"
      showIcon
      title={operation.message}
      description={
        <Space orientation="vertical" size={4}>
          <Text>{operation.status} · {operation.dryRun ? 'Dry-run' : '已提交'} · {operation.operationId}</Text>
          <Space wrap size={4}>
            {operation.plannedResources.map((resource) => <Text code key={resource}>{resource}</Text>)}
          </Space>
        </Space>
      }
    />
  );
}

function MetricItem({ label, value }: { label: string; value: string | number }) {
  return <Card className="metricItem" size="small"><Statistic title={label} value={value} /></Card>;
}

function QuotaMeter({ label, used, total, unit }: { label: string; used: number; total: number; unit: string }) {
  const percent = Math.min(Math.round((used / total) * 100), 100);
  return (
    <Card className="quotaItem" size="small">
      <Text type="secondary">{label}</Text>
      <Text strong>{used} / {total} {unit}</Text>
      <Progress percent={percent} size="small" strokeColor={{ from: '#1677ff', to: '#13c2c2' }} />
    </Card>
  );
}

function PanelTitle({ id, title, description }: { id: string; title: string; description: string }) {
  return (
    <div className="panelTitle">
      <Title level={4} id={id}>{title}</Title>
      <Text type="secondary">{description}</Text>
    </div>
  );
}

function EmptyPanel({ title, description }: { title: string; description: string }) {
  return (
    <Card className="panel" title={<PanelTitle id="empty-panel-title" title={title} description={description} />}>
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={description} />
    </Card>
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function runContainerCommand(containerId: string, command: ContainerCommand): Promise<ContainerOperationResponse> {
  if (command === 'start') {
    return startContainer(containerId);
  }
  if (command === 'stop') {
    return stopContainer(containerId);
  }
  if (command === 'restart') {
    return restartContainer(containerId);
  }
  return deleteContainer(containerId);
}
