import { test, expect, json } from '../fixtures/api';
import { aBooking } from '../../src/data/bookingBuilder';
import type { APIResponse } from '@playwright/test';
import type { BookingClient } from '../../src/api/BookingClient';

/**
 * Defectos conocidos (detalle en docs/defectos.md).
 *
 * Cada prueba describe el comportamiento CORRECTO según el contrato y se marca
 * con test.fail(): hoy falla porque el defecto existe. Si algún día lo corrigen,
 * Playwright avisará de que la prueba "pasó inesperadamente" para revisarla.
 */

/** Si la API acepta por error una reserva inválida, la borramos para no dejar basura. */
async function cleanup(res: APIResponse, authApi: BookingClient) {
  if (res.status() === 200) {
    const body = await res.json().catch(() => undefined);
    if (body?.bookingid) await authApi.delete(body.bookingid);
  }
}

test.describe('Defectos conocidos', () => {
  test('DEF-01 · POST sin campos obligatorios debe responder 400 (hoy: 500)', async ({ api, authApi }) => {
    test.fail(true, 'DEF-01: la API responde 500 Internal Server Error');
    const res = await api.create({ firstname: 'SoloNombre' });
    await cleanup(res, authApi);
    expect(res.status()).toBe(400);
  });

  test('DEF-02 · POST con precio no numérico debe responder 400 (hoy: 200 y guarda null)', async ({ api, authApi }) => {
    test.fail(true, 'DEF-02: acepta "totalprice": "cien" y lo guarda como null');
    const res = await api.create({ ...aBooking().build(), totalprice: 'cien' as unknown as number });
    await cleanup(res, authApi);
    expect(res.status()).toBe(400);
  });

  test('DEF-03 · POST con salida anterior a la entrada debe responder 400 (hoy: 200)', async ({ api, authApi }) => {
    test.fail(true, 'DEF-03: no valida el orden de las fechas');
    const res = await api.create(
      aBooking().with({ bookingdates: { checkin: '2027-03-15', checkout: '2027-03-10' } }).build(),
    );
    await cleanup(res, authApi);
    expect(res.status()).toBe(400);
  });

  test('DEF-04 · POST con fecha inválida debe responder 400 (hoy: 200 y guarda "0NaN-aN-aN")', async ({ api, authApi }) => {
    test.fail(true, 'DEF-04: guarda una fecha corrupta');
    const res = await api.create(
      aBooking().with({ bookingdates: { checkin: 'no-es-fecha', checkout: '2027-03-10' } }).build(),
    );
    await cleanup(res, authApi);
    expect(res.status()).toBe(400);
  });

  test('DEF-05 · POST con precio negativo debe responder 400 (hoy: 200)', async ({ api, authApi }) => {
    test.fail(true, 'DEF-05: acepta totalprice negativo');
    const res = await api.create(aBooking().with({ totalprice: -50 }).build());
    await cleanup(res, authApi);
    expect(res.status()).toBe(400);
  });

  test('DEF-06 · /auth con credenciales incorrectas debe responder 401 (hoy: 200)', async ({ api }) => {
    test.fail(true, 'DEF-06: responde 200 con {"reason":"Bad credentials"}');
    const res = await api.createToken({ username: 'admin', password: 'incorrecta' });
    expect(res.status()).toBe(401);
  });

  test('DEF-07 · DELETE exitoso debe responder 204 (hoy: 201 Created)', async ({ authApi, createBooking }) => {
    test.fail(true, 'DEF-07: usa 201 Created para un borrado');
    const { bookingid } = await createBooking();
    const res = await authApi.delete(bookingid);
    expect(res.status()).toBe(204);
  });

  test('DEF-08 · DELETE de una reserva inexistente debe responder 404 (hoy: 405)', async ({ authApi }) => {
    test.fail(true, 'DEF-08: responde 405 Method Not Allowed');
    const res = await authApi.delete(999_999_999);
    expect(res.status()).toBe(404);
  });

  test('DEF-02b · una reserva guardada con precio no numérico rompe el contrato', async ({ api, authApi }) => {
    test.fail(true, 'Consecuencia de DEF-02: GET devuelve totalprice null');
    const res = await api.create({ ...aBooking().build(), totalprice: 'cien' as unknown as number });
    const { bookingid } = await json<{ bookingid: number }>(res);
    try {
      expect(await json(await api.get(bookingid))).toMatchSchema('Booking');
    } finally {
      await authApi.delete(bookingid);
    }
  });
});
