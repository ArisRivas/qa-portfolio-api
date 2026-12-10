import { test, expect, json } from '../fixtures/api';
import { uniqueSuffix } from '../../src/data/bookingBuilder';

type IdList = { bookingid: number }[];

test.describe('Reservas: búsqueda y filtros', () => {
  test('lista reservas con el formato del contrato @smoke', async ({ api }) => {
    const res = await api.list();
    expect(res.status()).toBe(200);
    const body = await json<IdList>(res);
    expect(body).toMatchSchema('BookingIdList');
    expect(body.length).toBeGreaterThan(0);
  });

  test('filtra por nombre y apellido', async ({ api, createBooking }) => {
    const lastname = `Filtro-${uniqueSuffix()}`;
    const { bookingid } = await createBooking({ firstname: 'Rosa', lastname });

    const body = await json<IdList>(await api.list({ firstname: 'Rosa', lastname }));
    expect(body).toMatchSchema('BookingIdList');
    expect(body).toEqual([{ bookingid }]);
  });

  test('solo devuelve las reservas que coinciden con el filtro', async ({ api, createBooking }) => {
    const lastname = `Varios-${uniqueSuffix()}`;
    const a = await createBooking({ lastname });
    const b = await createBooking({ lastname });
    await createBooking(); // otra reserva que no debe aparecer

    const ids = (await json<IdList>(await api.list({ lastname }))).map((x) => x.bookingid);
    expect(ids.sort()).toEqual([a.bookingid, b.bookingid].sort());
  });

  test('devuelve una lista vacía si nada coincide', async ({ api }) => {
    const body = await json<IdList>(await api.list({ lastname: `NoExiste-${uniqueSuffix()}` }));
    expect(body).toEqual([]);
  });
});
