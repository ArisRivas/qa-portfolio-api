import { test, expect, json } from '../fixtures/api';

test.describe('Estado y autenticación', () => {
  test('la API responde al health check @smoke', async ({ api }) => {
    const res = await api.ping();
    expect(res.status()).toBe(201);
  });

  test('genera un token con credenciales válidas @smoke', async ({ api }) => {
    const res = await api.createToken();
    expect(res.status()).toBe(200);
    const body = await json(res);
    expect(body).toMatchSchema('AuthResponse');
  });

  test('genera un token distinto en cada inicio de sesión', async ({ api }) => {
    const first = await json<{ token: string }>(await api.createToken());
    const second = await json<{ token: string }>(await api.createToken());
    expect(first.token).not.toBe(second.token);
  });

  test('no entrega token con contraseña incorrecta', async ({ api }) => {
    const res = await api.createToken({ username: 'admin', password: 'incorrecta' });
    const body = await json<Record<string, unknown>>(res);
    expect(body).not.toHaveProperty('token');
    expect(body).toEqual({ reason: 'Bad credentials' });
  });
});
