import { LockOutlined, SafetyCertificateOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Space, Typography } from 'antd';
import { useState } from 'react';
import { login } from '../api/client/authApi';
import { ApiClientError } from '../api/client/httpClient';
import type { AuthSessionResponse, LoginRequest } from '../api/generated/apiTypes';

const { Paragraph, Text, Title } = Typography;

interface LoginPageProps {
  onAuthenticated: (session: AuthSessionResponse) => void;
}

export function LoginPage({ onAuthenticated }: LoginPageProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(values: LoginRequest) {
    setSubmitting(true);
    setError(null);
    try {
      onAuthenticated(await login(values));
    } catch (loginError) {
      setError(
        loginError instanceof ApiClientError && loginError.code === 'AUTHENTICATION_FAILED'
          ? '账号或密码错误'
          : loginError instanceof Error
            ? loginError.message
            : '登录失败，请稍后重试'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="loginPage">
      <section className="loginStory" aria-labelledby="login-product-title">
        <div className="loginBrand">
          <span className="brandMark">AI</span>
          <div>
            <Text>AILB AIStudio</Text>
            <span>Enterprise AI workspace</span>
          </div>
        </div>
        <div className="loginStoryCopy">
          <Text className="loginEyebrow">SECURE DEVELOPMENT PLANE</Text>
          <Title id="login-product-title">让每一次算力使用都有边界、有依据、可追踪。</Title>
          <Paragraph>
            统一管理工作空间、开发容器、GPU 资源与镜像，让研发效率和平台治理在同一个入口协同。
          </Paragraph>
        </div>
        <div className="loginTrustBand">
          <SafetyCertificateOutlined />
          <div>
            <Text strong>身份与权限由服务端校验</Text>
            <Text>会话采用 HttpOnly Cookie，管理控制台仅对最高管理员开放。</Text>
          </div>
        </div>
      </section>

      <section className="loginPanel" aria-labelledby="login-title">
        <Card className="loginCard" variant="borderless">
          <Space orientation="vertical" size={4} className="loginHeading">
            <Title level={2} id="login-title">登录平台</Title>
            <Text type="secondary">使用管理员分配的账号进入工作空间</Text>
          </Space>

          {error && <Alert type="error" showIcon title="无法登录" description={error} />}

          <Form<LoginRequest>
            layout="vertical"
            requiredMark={false}
            onFinish={(values) => void handleLogin(values)}
          >
            <Form.Item
              label="账号"
              name="username"
              rules={[
                { required: true, message: '请输入账号' },
                { max: 128, message: '账号不能超过 128 个字符' }
              ]}
            >
              <Input prefix={<UserOutlined />} autoComplete="username" placeholder="请输入账号" size="large" />
            </Form.Item>
            <Form.Item
              label="密码"
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { max: 256, message: '密码不能超过 256 个字符' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                autoComplete="current-password"
                placeholder="请输入密码"
                size="large"
              />
            </Form.Item>
            <Button aria-label="登录" type="primary" htmlType="submit" size="large" block loading={submitting}>
              登录
            </Button>
          </Form>

          <Text className="loginSupport" type="secondary">
            无法登录时，请联系平台管理员确认账号状态与角色权限。
          </Text>
        </Card>
      </section>
    </main>
  );
}
