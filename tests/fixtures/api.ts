import { test as base, expect as baseExpect, type APIResponse } from '@playwright/test';
import { BookingClient } from '../../src/api/BookingClient';
import { validateAgainst, type SchemaName } from '../../src/contract/openapi';
import type { Booking, CreatedBooking } from '../../src/data/types';
import { aBooking } from '../../src/data/bookingBuilder';

type Fixtures = {
  /** Cliente sin autenticar. */
  api: BookingClient;
  /** Cliente con token válido. */
  authApi: BookingClient;
  /** Crea reservas de prueba y las elimina al terminar la prueba. */
  createBooking: (overrides?: Partial<Booking>) => Promise<CreatedBooking>;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  authApi: async ({ request }, use) => {
    const client = new BookingClient(request);
    await client.authenticate();
    await use(client);
  },

  createBooking: async ({ request }, use) => {
    const client = new BookingClient(request);
    const created: number[] = [];

    await use(async (overrides = {}) => {
      const res = await client.create(aBooking().with(overrides).build());
      baseExpect(res.status(), 'la reserva de prueba debe crearse').toBe(200);
      const body = (await res.json()) as CreatedBooking;
      created.push(body.bookingid);
      return body;
    });

    // Limpieza: la API es pública y compartida, no dejamos datos de prueba.
    if (created.length) {
      await client.authenticate();
      for (const id of created) await client.delete(id);
    }
  },
});

/** Matcher propio: valida un objeto contra un esquema del contrato OpenAPI. */
export const expect = baseExpect.extend({
  toMatchSchema(received: unknown, schema: SchemaName) {
    const errors = validateAgainst(schema, received);
    const pass = errors.length === 0;
    return {
      pass,
      name: 'toMatchSchema',
      message: () =>
        pass
          ? `Se esperaba que NO cumpliera el esquema "${schema}"`
          : `La respuesta no cumple el esquema "${schema}" del contrato:\n  - ${errors.join('\n  - ')}\n\nRecibido: ${JSON.stringify(received, null, 2)}`,
    };
  },
});

/** Lee el cuerpo JSON y muestra el texto crudo si no es JSON válido. */
export async function json<T = unknown>(res: APIResponse): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Respuesta no es JSON (HTTP ${res.status()}): ${text.slice(0, 200)}`);
  }
}
