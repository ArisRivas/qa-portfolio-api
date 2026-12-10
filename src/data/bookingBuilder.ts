import type { Booking } from './types';

const FIRST_NAMES = ['Ana', 'Luis', 'Carmen', 'José', 'María', 'Pedro', 'Rosa', 'Juan'];
const LAST_NAMES = ['Pérez', 'Gómez', 'Rodríguez', 'Martínez', 'Santos', 'Reyes'];
const NEEDS = ['Breakfast', 'Late checkout', 'Extra pillow', 'Airport transfer'];

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Sufijo único para no chocar con datos de otras personas en una API pública. */
export const uniqueSuffix = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Builder de reservas: genera datos válidos y aleatorios por defecto y permite
 * sobrescribir solo lo que cada prueba necesita.
 */
export class BookingBuilder {
  private booking: Booking;

  constructor() {
    const checkin = new Date();
    checkin.setDate(checkin.getDate() + 30 + Math.floor(Math.random() * 60));
    const checkout = new Date(checkin);
    checkout.setDate(checkout.getDate() + 1 + Math.floor(Math.random() * 7));

    this.booking = {
      firstname: pick(FIRST_NAMES),
      lastname: `${pick(LAST_NAMES)}-${uniqueSuffix()}`,
      totalprice: 50 + Math.floor(Math.random() * 450),
      depositpaid: Math.random() > 0.5,
      bookingdates: { checkin: isoDate(checkin), checkout: isoDate(checkout) },
      additionalneeds: pick(NEEDS),
    };
  }

  with(overrides: Partial<Booking>): this {
    this.booking = { ...this.booking, ...overrides };
    return this;
  }

  build(): Booking {
    return structuredClone(this.booking);
  }
}

export const aBooking = () => new BookingBuilder();
