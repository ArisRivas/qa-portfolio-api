import fs from 'node:fs';
import path from 'node:path';
import Ajv, { type ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';

/**
 * Carga el contrato OpenAPI y compila sus esquemas con AJV para validar
 * las respuestas reales de la API contra lo que promete el contrato.
 */
const SPEC_PATH = path.resolve(__dirname, '../../openapi/restful-booker.yaml');
const SPEC_ID = 'restful-booker';

const spec = parse(fs.readFileSync(SPEC_PATH, 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
ajv.addSchema(spec, SPEC_ID);

export type SchemaName = keyof typeof spec.components.schemas & string;

const cache = new Map<string, ValidateFunction>();

export function validatorFor(schema: SchemaName): ValidateFunction {
  let fn = cache.get(schema);
  if (!fn) {
    fn = ajv.getSchema(`${SPEC_ID}#/components/schemas/${schema}`);
    if (!fn) throw new Error(`El esquema "${schema}" no existe en el contrato`);
    cache.set(schema, fn);
  }
  return fn;
}

/** Devuelve los errores de validación en un formato legible, o [] si es válido. */
export function validateAgainst(schema: SchemaName, data: unknown): string[] {
  const validate = validatorFor(schema);
  if (validate(data)) return [];
  return (validate.errors ?? []).map(
    (e) => `${e.instancePath || '(raíz)'} ${e.message}${e.params ? ' ' + JSON.stringify(e.params) : ''}`,
  );
}

/** Lista las operaciones declaradas en el contrato, p. ej. "GET /booking/{id}". */
export function contractOperations(): string[] {
  const ops: string[] = [];
  for (const [route, item] of Object.entries<Record<string, unknown>>(spec.paths)) {
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      if (item[method]) ops.push(`${method.toUpperCase()} ${route}`);
    }
  }
  return ops;
}
