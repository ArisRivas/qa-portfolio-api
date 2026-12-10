import { test, expect, json } from '../fixtures/api';
import { aBooking } from '../../src/data/bookingBuilder';
import type { Booking } from '../../src/data/types';

/**
 * Las operaciones que modifican datos exigen un token válido. Además de comprobar
 * el 403, verificamos que la reserva no cambió.
 */
test.describe('Seguridad: operaciones protegidas', () => {
  const tokens = [
    { title: 'sin token', token: undefined },
    { title: 'con un token inválido', token: 'token-invalido' },
  ];

  for (const { title, token } of tokens) {
    test.describe(title, () => {
      test('PUT responde 403 y no modifica la reserva', async ({ api, createBooking }) => {
        const { bookingid, booking } = await createBooking();
        api.useToken(token);

        const res = await api.update(bookingid, aBooking().build(), token !== undefined);
        expect(res.status()).toBe(403);
        expect(await json<Booking>(await api.get(bookingid))).toEqual(booking);
      });

      test('PATCH responde 403 y no modifica la reserva', async ({ api, createBooking }) => {
        const { bookingid, booking } = await createBooking();
        api.useToken(token);

        const res = await api.patch(bookingid, { firstname: 'Intruso' }, token !== undefined);
        expect(res.status()).toBe(403);
        expect(await json<Booking>(await api.get(bookingid))).toEqual(booking);
      });

      test('DELETE responde 403 y la reserva sigue existiendo', async ({ api, createBooking }) => {
        const { bookingid } = await createBooking();
        api.useToken(token);

        const res = await api.delete(bookingid, token !== undefined);
        expect(res.status()).toBe(403);
        expect((await api.get(bookingid)).status()).toBe(200);
      });
    });
  }
});
