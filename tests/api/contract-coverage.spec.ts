import { test, expect } from '../fixtures/api';
import { contractOperations } from '../../src/contract/openapi';

/**
 * Comprueba que cada operación del contrato OpenAPI tiene al menos una prueba
 * que la ejercita, para que la suite no se quede atrás si el contrato crece.
 */
const COVERED: Record<string, string> = {
  'GET /ping': 'health-auth.spec.ts',
  'POST /auth': 'health-auth.spec.ts',
  'GET /booking': 'booking-search.spec.ts',
  'POST /booking': 'booking-crud.spec.ts',
  'GET /booking/{id}': 'booking-crud.spec.ts',
  'PUT /booking/{id}': 'booking-crud.spec.ts, security.spec.ts',
  'PATCH /booking/{id}': 'booking-crud.spec.ts, security.spec.ts',
  'DELETE /booking/{id}': 'booking-crud.spec.ts, security.spec.ts',
};

test('todas las operaciones del contrato tienen pruebas', () => {
  const missing = contractOperations().filter((op) => !COVERED[op]);
  expect(missing, `Operaciones sin cobertura: ${missing.join(', ')}`).toEqual([]);
});
