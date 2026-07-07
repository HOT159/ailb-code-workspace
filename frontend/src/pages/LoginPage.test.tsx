import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { login } from '../api/client/authApi';
import { LoginPage } from './LoginPage';

vi.mock('../api/client/authApi', () => ({
  login: vi.fn()
}));

describe('LoginPage', () => {
  beforeEach(() => {
    vi.mocked(login).mockReset();
  });

  it('authenticates with the entered credentials', async () => {
    const session = {
      userId: 'admin',
      displayName: '平台管理员',
      globalRoles: ['PlatformAdmin'],
      expiresAt: '2026-07-06T12:00:00Z'
    };
    vi.mocked(login).mockResolvedValueOnce(session);
    const onAuthenticated = vi.fn();

    render(<LoginPage onAuthenticated={onAuthenticated} />);

    fireEvent.change(screen.getByPlaceholderText('请输入账号'), { target: { value: 'admin' } });
    fireEvent.change(screen.getByPlaceholderText('请输入密码'), { target: { value: 'secret-password' } });
    fireEvent.click(screen.getByRole('button', { name: '登录' }));

    expect(await screen.findByText('让每一次算力使用都有边界、有依据、可追踪。')).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith({ username: 'admin', password: 'secret-password' });
    await vi.waitFor(() => expect(onAuthenticated).toHaveBeenCalledWith(session));
  });

  it('shows a useful error when authentication fails', async () => {
    vi.mocked(login).mockRejectedValueOnce(new Error('账号或密码错误'));

    render(<LoginPage onAuthenticated={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('请输入账号'), { target: { value: 'admin' } });
    fireEvent.change(screen.getByPlaceholderText('请输入密码'), { target: { value: 'wrong-password' } });
    fireEvent.click(screen.getByRole('button', { name: '登录' }));

    expect(await screen.findByText('账号或密码错误')).toBeInTheDocument();
  });
});
