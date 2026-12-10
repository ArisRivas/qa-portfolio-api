import { test, expect, json } from '../fixtures/api';
import { aBooking } from '../../src/data/bookingBuilder';
import type { Booking, CreatedBooking } from '../../src/data/types';

test.describe('Reservas: ciclo de vida completo', () => {
  test('crea, consulta, actualiza y elimina una reserva @smoke', async ({ api, authApi }) => {
    const booking = aBooking().build();
    let id = 0;

    await test.step('POST /booking crea la reserva y devuelve su ID', async () => {
      const res = await api.create(booking);
      expect(res.status()).toBe(200);
      const body = await json<CreatedBooking>(res);
      expect(body).toMatchSchema('CreatedBooking');
      expect(body.booking).toEqual(booking);
      id = body.bookingid;
    });

    await test.step('GET /booking/{id} devuelve los mismos datos', async () => {
      const res = await api.get(id);
      expect(res.status()).toBe(200);
      const body = await json<Booking>(res);
      expect(body).toMatchSchema('Booking');
      expect(body).toEqual(booking);
    });

    const updated = aBooking().with({ firstname: 'Actualizado', depositpaid: !booking.depositpaid }).build();

    await test.step('PUT /booking/{id} reemplaza la reserva completa', async () => {
      const res = await authApi.update(id, updated);
      expect(res.status()).toBe(200);
      const body = await json<Booking>(res);
      expect(body).toMatchSchema('Booking');
      expect(body).toEqual(updated);
    });

    await test.step('PATCH /booking/{id} cambia solo los campos enviados', async () => {
      const res = await authApi.patch(id, { totalprice: 999, additionalneeds: 'Cuna' });
      expect(res.status()).toBe(200);
      const body = await json<Booking>(res);
      expect(body).toMatchSchema('Booking');
      expect(body).toEqual({ ...updated, totalprice: 999, additionalneeds: 'Cuna' });
    });

    await test.step('DELETE /booking/{id} elimina la reserva', async () => {
      const res = await authApi.delete(id);
      expect(res.ok()).toBe(true);
      expect((await api.get(id)).status()).toBe(404);
    });
  });

  test('acepta una reserva sin el campo opcional additionalneeds', async ({ api, authApi }) => {
    const { additionalneeds: _omitted, ...withoutNeeds } = aBooking().build();

    const res = await api.create(withoutNeeds);
    expect(res.status()).toBe(200);
    const { bookingid } = await json<CreatedBooking>(res);

    try {
      const stored = await json<Booking>(await api.get(bookingid));
      expect(stored).toMatchSchema('Booking');
      expect(stored).not.toHaveProperty('additionalneeds');
      expect(stored).toEqual(withoutNeeds);
    } finally {
      await authApi.delete(bookingid);
    }
  });

  const variations: { title: string; overrides: Partial<Booking> }[] = [
    { title: 'con depósito pagado', overrides: { depositpaid: true } },
    { title: 'sin depósito pagado', overrides: { depositpaid: false } },
    { title: 'con nombres acentuados', overrides: { firstname: 'José Ángel', lastname: 'Núñez' } },
    { title: 'con precio cero', overrides: { totalprice: 0 } },
  ];

  for (const { title, overrides } of variations) {
    test(`crea una reserva ${title}`, async ({ api, createBooking }) => {
      const { bookingid, booking } = await createBooking(overrides);
      expect(booking).toMatchObject(overrides);
      const stored = await json<Booking>(await api.get(bookingid));
      expect(stored).toEqual(booking);
    });
  }
});
