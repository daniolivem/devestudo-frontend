import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Sidebar from '../Sidebar';
import api from '../../../services/api';

vi.mock('../../../services/api', () => ({
  default: { get: vi.fn() },
}));

describe('Sidebar', () => {
  beforeEach(() => {
    window.localStorage.clear();
    api.get.mockResolvedValue({ data: { user: { id: 'admin-1', role: 'ADMIN' } } });
  });

  it('waits for session validation before showing role-specific navigation', async () => {
    let resolveSession;
    api.get.mockReturnValueOnce(new Promise((resolve) => {
      resolveSession = resolve;
    }));
    window.localStorage.setItem('token', 'token');
    window.localStorage.setItem('user', JSON.stringify({ id: 'user-1', role: 'STUDENT' }));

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
});
