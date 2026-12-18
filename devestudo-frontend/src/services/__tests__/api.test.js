import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import api from '../api';
import { getErrorMessage, normalizeApiError } from '../errors';

let mock;

beforeEach(() => {
  mock = new MockAdapter(api);
  window.localStorage.clear();
  window.sessionStorage.clear();
});

afterEach(() => {
  mock.restore();
  vi.useRealTimers();
});

describe('api interceptor', () => {
  it('mantém a mensagem enviada pelo backend em erros 400', async () => {
    mock.onGet('/validacao').reply(400, { message: 'Senha inválida' });

    const error = await api.get('/validacao').catch((err) => err);

    expect(error.message).toBe('Senha inválida');
    expect(getErrorMessage(error)).toBe('Senha inválida');
  });

  it('traduz erro 500 sem mensagem do backend', async () => {
    mock.onGet('/falha').reply(500, {});

    const error = await api.get('/falha').catch((err) => err);

    expect(error.message).toBe('Erro interno do servidor. Tente novamente em instantes.');
  });

  it('repete falhas de conexão até duas vezes sem encerrar a sessão', async () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem('token', 'token-atual');
    window.sessionStorage.setItem('user', '{"id":"1"}');
    mock.onGet('/offline').networkError();

    const request = api.get('/offline').catch((err) => err);
    await vi.advanceTimersByTimeAsync(6000);
    const error = await request;

    expect(error.message).toContain('Não foi possível conectar ao servidor');
    expect(mock.history.get).toHaveLength(3);
    expect(window.sessionStorage.getItem('token')).toBe('token-atual');
    expect(window.sessionStorage.getItem('user')).toBe('{"id":"1"}');
  });

  it.each([
    [401, 'Sessão expirada'],
    [403, 'Acesso negado'],
    [500, 'Backend indisponível'],
  ])('mantém a mensagem HTTP do status %i', async (status, message) => {
    mock.onGet('/mensagem-http').reply(status, { message });

    const error = await api.get('/mensagem-http').catch((err) => err);

    expect(error.message).toBe(message);
  });

  it('envia o token da aba, não um token compartilhado no localStorage', async () => {
    window.localStorage.setItem('token', 'shared-token');
    window.sessionStorage.setItem('token', 'tab-token');
    mock.onGet('/protegido').reply((config) => [200, { authorization: config.headers.Authorization }]);

    const response = await api.get('/protegido');

    expect(response.data.authorization).toBe('Bearer tab-token');
  });

  it('limpa a sessão e dispara auth:unauthorized em 401', async () => {
    window.sessionStorage.setItem('token', 'token-antigo');
    window.sessionStorage.setItem('user', '{"id":"1"}');
    const onUnauthorized = vi.fn();
    window.addEventListener('auth:unauthorized', onUnauthorized);
    mock.onGet('/protegido').reply(401, { message: 'Token expirado' });

    await api.get('/protegido').catch(() => {});

    expect(window.sessionStorage.getItem('token')).toBeNull();
    expect(window.sessionStorage.getItem('user')).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    window.removeEventListener('auth:unauthorized', onUnauthorized);
  });
});

describe('normalizeApiError', () => {
  it('trata erro sem resposta como falha de conexão', () => {
    expect(normalizeApiError({}).message).toContain('Não foi possível conectar ao servidor');
    expect(getErrorMessage()).toBe('Não foi possível concluir a operação.');
  });
});
