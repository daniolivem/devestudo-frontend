import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Sidebar from '../Sidebar';
import api from '../../../services/api';

vi.mock('../../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

describe('Sidebar', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    api.get.mockResolvedValue({ data: { user: { id: 'admin-1', role: 'ADMIN' } } });
    api.post.mockResolvedValue({ data: { message: 'Sessão encerrada com sucesso' } });
  });

  it('waits for session validation before showing role-specific navigation', async () => {
    let resolveSession;
    api.get.mockReturnValueOnce(new Promise((resolve) => {
      resolveSession = resolve;
    }));
    window.sessionStorage.setItem('token', 'token');
    window.sessionStorage.setItem('user', JSON.stringify({ id: 'user-1', role: 'STUDENT' }));

    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Validando navegação');
    expect(screen.queryByRole('link', { name: 'Grupos' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Usuários' })).not.toBeInTheDocument();

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/auth/me'));
    resolveSession({ data: { user: { id: 'admin-1', role: 'ADMIN' } } });

    expect(await screen.findByRole('link', { name: 'Usuários' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Categorias' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Denúncias e auditoria' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Grupos' })).toBeInTheDocument();
  });

  it('revokes the server session when logging out', async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem('token', 'token');
    window.sessionStorage.setItem('user', JSON.stringify({ id: 'user-1', role: 'STUDENT' }));

    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/logout'));
    expect(window.sessionStorage.getItem('token')).toBeNull();
    expect(window.sessionStorage.getItem('user')).toBeNull();
  });
});
