import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import api from '../../services/api';
import { useAuthSession } from '../useAuthSession';

vi.mock('../../services/api', () => ({
  default: { get: vi.fn() },
}));

describe('useAuthSession', () => {
  beforeEach(() => {
    api.get.mockReset();
    window.sessionStorage.clear();
  });

  it('preserves the cached session when the profile request has no response', async () => {
    const user = { id: 'u1', name: 'Aluno' };
    window.sessionStorage.setItem('token', 'token-atual');
    window.sessionStorage.setItem('user', JSON.stringify(user));
    api.get.mockRejectedValueOnce(new Error('Network Error'));

    const { result } = renderHook(() => useAuthSession());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.user).toEqual(user);
    expect(window.sessionStorage.getItem('token')).toBe('token-atual');
    expect(window.sessionStorage.getItem('user')).toBe(JSON.stringify(user));
  });
});
