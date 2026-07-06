import { CheckCircleFilled, ClockCircleFilled, CloseCircleFilled } from '@ant-design/icons';
import { Tag } from 'antd';

interface StatusBadgeProps {
  status: string;
}

const readyStatuses = new Set(['UP', 'ACTIVE', 'RUNNING', 'SUCCESS', 'HEALTHY', 'PLATFORMADMIN', '扫描通过']);
const warningStatuses = new Set(['STOPPED', 'CREATING', 'DELETING', 'UNKNOWN', 'ACCEPTED', 'DRY-RUN', '待扫描']);

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalizedStatus = status.toUpperCase();
  const isReady = readyStatuses.has(normalizedStatus);
  const isWarning = warningStatuses.has(normalizedStatus);
  const color = isReady ? 'success' : isWarning ? 'warning' : 'error';
  const icon = isReady ? <CheckCircleFilled /> : isWarning ? <ClockCircleFilled /> : <CloseCircleFilled />;

  return (
    <Tag className="statusBadge" color={color} icon={icon}>
      {status}
    </Tag>
  );
}
