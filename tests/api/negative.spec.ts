import { test, expect } from '../fixtures/api';

test.describe('Casos negativos', () => {
  test('GET de una reserva inexistente responde 404', async ({ api }) => {
    expect((await api.get(999_999_999)).status()).toBe(404);
  });

  test('GET con un ID no numérico responde 404', async ({ request }) => {
    expect((await request.get('/booking/abc')).status()).toBe(404);
  });

  test('una reserva eliminada ya no se puede consultar', async ({ api, authApi, createBooking }) => {
    const { bookingid } = await createBooking();
    await authApi.delete(bookingid);
    expect((await api.get(bookingid)).status()).toBe(404);
  });
});
