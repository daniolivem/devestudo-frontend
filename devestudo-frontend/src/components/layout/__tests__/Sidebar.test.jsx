import { render, screen } from '@testing-library/react';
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

  it('shows admin navigation immediately from the cached session', () => {
    window.localStorage.setItem('token', 'token');
    window.localStorage.setItem('user', JSON.stringify({ id: 'admin-1', role: 'ADMIN' }));

    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Usuários' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Categorias' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Denúncias e auditoria' })).toBeInTheDocument();
  });
});
