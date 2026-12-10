import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Booking } from '../data/types';

export interface Credentials {
  username: string;
  password: string;
}

/** Credenciales públicas de práctica que publica la documentación de Restful-Booker. */
export const ADMIN: Credentials = {
  username: process.env.BOOKER_USER ?? 'admin',
  password: process.env.BOOKER_PASSWORD ?? 'password123',
};

/**
 * Cliente de la API: concentra rutas, cabeceras y autenticación para que las
 * pruebas se lean como escenarios de negocio.
 */
export class BookingClient {
  private token?: string;

  constructor(private readonly request: APIRequestContext) {}

  private headers(auth: boolean): Record<string, string> {
    const h: Record<string, string> = { Accept: 'application/json' };
    if (auth && this.token) h.Cookie = `token=${this.token}`;
    return h;
  }

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  createToken(credentials: Credentials = ADMIN): Promise<APIResponse> {
    return this.request.post('/auth', { data: credentials });
  }

  /** Obtiene un token y lo usa en las siguientes peticiones protegidas. */
  async authenticate(credentials: Credentials = ADMIN): Promise<string> {
    const res = await this.createToken(credentials);
    const body = await res.json();
    if (!body.token) throw new Error(`No se pudo autenticar: ${JSON.stringify(body)}`);
    this.token = body.token;
    return body.token;
  }

  useToken(token: string | undefined): this {
    this.token = token;
    return this;
  }

  list(filters: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: filters, headers: this.headers(false) });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, { headers: this.headers(false) });
  }

  create(booking: Partial<Booking> | Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking, headers: this.headers(false) });
  }

  update(id: number, booking: Booking, auth = true): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: this.headers(auth) });
  }

  patch(id: number, changes: Partial<Booking>, auth = true): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: changes, headers: this.headers(auth) });
  }

  delete(id: number, auth = true): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.headers(auth) });
  }
}
