import { App as AntdApp, ConfigProvider, theme } from 'antd';
import { PlatformConsolePage } from '../pages/PlatformConsolePage';

export function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          colorInfo: '#1677ff',
          colorSuccess: '#13a8a8',
          colorWarning: '#faad14',
          colorError: '#ff4d4f',
          colorText: '#1f2937',
          colorTextSecondary: '#64748b',
          colorBgLayout: '#f4f7fb',
          colorBorderSecondary: '#e8edf3',
          borderRadius: 8,
          borderRadiusLG: 12,
          controlHeight: 36,
          fontFamily:
            '"Inter", "PingFang SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          boxShadowSecondary: '0 8px 28px rgba(15, 42, 71, 0.08)'
        },
        components: {
          Button: {
            primaryShadow: '0 4px 12px rgba(22, 119, 255, 0.22)'
          },
          Card: {
            headerBg: '#ffffff'
          },
          Menu: {
            darkItemBg: 'transparent',
            darkItemColor: '#aebed0',
            darkItemHoverBg: 'rgba(255, 255, 255, 0.08)',
            darkItemSelectedBg: '#1677ff',
            darkItemSelectedColor: '#ffffff',
            itemBorderRadius: 8
          },
          Table: {
            headerBg: '#f8fafc',
            headerColor: '#526174',
            rowHoverBg: '#f5f9ff'
          }
        }
      }}
    >
      <AntdApp>
        <PlatformConsolePage />
      </AntdApp>
    </ConfigProvider>
  );
}
