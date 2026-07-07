import { App as AntdApp, ConfigProvider, Result, Spin, theme } from 'antd';
import { useEffect, useState } from 'react';
import { getCurrentSession, logout } from '../api/client/authApi';
import { ApiClientError } from '../api/client/httpClient';
import type { AuthSessionResponse } from '../api/generated/apiTypes';
import { LoginPage } from '../pages/LoginPage';
import { PlatformConsolePage } from '../pages/PlatformConsolePage';

type AuthState =
  | { kind: 'loading' }
  | { kind: 'anonymous' }
  | { kind: 'authenticated'; session: AuthSessionResponse }
  | { kind: 'error'; message: string };

export function App() {
  const [authState, setAuthState] = useState<AuthState>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    getCurrentSession()
      .then((session) => {
        if (active) setAuthState({ kind: 'authenticated', session });
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiClientError && error.status === 401) {
          setAuthState({ kind: 'anonymous' });
        } else {
          setAuthState({ kind: 'error', message: error instanceof Error ? error.message : '认证服务暂时不可用' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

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
        {authState.kind === 'loading' && (
          <div className="authLoading" aria-live="polite">
            <Spin size="large" description="正在验证登录状态..." />
          </div>
        )}
        {authState.kind === 'anonymous' && (
          <LoginPage onAuthenticated={(session) => setAuthState({ kind: 'authenticated', session })} />
        )}
        {authState.kind === 'authenticated' && (
          <PlatformConsolePage
            onAuthenticationRequired={() => setAuthState({ kind: 'anonymous' })}
            onLogout={async () => {
              try {
                await logout();
              } finally {
                setAuthState({ kind: 'anonymous' });
              }
            }}
          />
        )}
        {authState.kind === 'error' && (
          <Result status="warning" title="认证服务不可用" subTitle={authState.message} />
        )}
      </AntdApp>
    </ConfigProvider>
  );
}
