import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from '../Login';
import api from '../../../services/api';

vi.mock('../../../services/api', () => ({
  default: { post: vi.fn() },
}));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<p>Painel do aluno</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fillCredentials(user) {
  await user.type(screen.getByPlaceholderText('seu@email.com'), 'aluno@example.com');
  await user.type(screen.getByPlaceholderText('••••••••'), 'Senha1234');
}

describe('Login', () => {
  beforeEach(() => {
    api.post.mockReset();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('mostra estado de envio, erro de conexão e libera o botão', async () => {
    const user = userEvent.setup();
    const pending = deferred();
    api.post.mockReturnValueOnce(pending.promise);
    renderLogin();
    await fillCredentials(user);

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'aluno@example.com',
      password: 'Senha1234',
    });
    expect(screen.getByRole('button', { name: 'Conectando...' })).toBeDisabled();

    pending.reject(new Error('Não foi possível conectar ao servidor.'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conectar ao servidor.');
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled();
  });

  it('avisa quando o servidor demora a iniciar sem liberar o botão', async () => {
    const user = userEvent.setup();
    const pending = deferred();
    api.post.mockReturnValueOnce(pending.promise);
    renderLogin();
    await fillCredentials(user);

    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Conectando...');

    await act(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 4100));
    });

    expect(screen.getByRole('status')).toHaveTextContent('O servidor está iniciando, aguarde...');
    expect(screen.getByRole('button', { name: 'Conectando...' })).toBeDisabled();

    await act(async () => {
      pending.resolve({ data: { token: 'jwt-token', user: { id: 'u1', name: 'Aluno' } } });
      await pending.promise;
    });
    expect(screen.getByText('Painel do aluno')).toBeInTheDocument();
  }, 10000);

  it('salva a sessão e navega para o dashboard', async () => {
    const user = userEvent.setup();
    api.post.mockResolvedValueOnce({ data: { token: 'jwt-token', user: { id: 'u1', name: 'Aluno' } } });
    renderLogin();
    await fillCredentials(user);

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Painel do aluno')).toBeInTheDocument();
    expect(window.sessionStorage.getItem('token')).toBe('jwt-token');
    expect(window.sessionStorage.getItem('user')).toContain('"id":"u1"');
  });
});
