# Pruebas de API y de contrato con Playwright + TypeScript

![Pruebas de API](https://github.com/ArisRivas/qa-portfolio-api/actions/workflows/api-tests.yml/badge.svg)

Suite automatizada para la API REST **[Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html)**, una API pública de reservas de hotel pensada para practicar. El proyecto cubre las pruebas funcionales, la validación contra un **contrato OpenAPI**, la seguridad y el **reporte de defectos**.

## Qué cubre

| Área | Qué se prueba |
|---|---|
| **Estado y autenticación** | Health check, obtención de token, tokens únicos y credenciales incorrectas |
| **CRUD de reservas** | Ciclo completo en pasos: crear → consultar → reemplazar (PUT) → actualizar parcialmente (PATCH) → eliminar, más variaciones de datos |
| **Búsqueda** | Filtros por nombre y apellido, resultados exactos y lista vacía |
| **Seguridad** | PUT, PATCH y DELETE sin token o con un token inválido devuelven 403 **y los datos no cambian** |
| **Casos negativos** | Recursos inexistentes, IDs no numéricos y reservas eliminadas |
| **Contrato** | Cada respuesta se valida contra [`openapi/restful-booker.yaml`](openapi/restful-booker.yaml), y una prueba exige que todas las operaciones del contrato estén cubiertas |
| **Defectos conocidos** | 8 defectos reales documentados en [`docs/defectos.md`](docs/defectos.md) y reproducidos automáticamente |

**33 pruebas**, que se ejecutan en unos 4 segundos.

## Defectos encontrados

Durante el análisis encontré 8 defectos: validaciones que faltan, códigos HTTP incorrectos y datos corruptos guardados. Cada uno está documentado con pasos, resultado esperado, resultado obtenido, severidad y prioridad en **[docs/defectos.md](docs/defectos.md)**.

En la suite, cada defecto tiene una prueba del comportamiento correcto marcada con `test.fail()`. Hoy falla como se espera, y si el defecto se corrige, Playwright avisa para cerrarlo.

## Buenas prácticas aplicadas

- **Validación de contrato** con AJV a partir del OpenAPI, mediante un *matcher* propio: `expect(body).toMatchSchema('Booking')`. Si algo no cumple, el error indica el campo exacto (por ejemplo, `/totalprice must be integer`).
- **Cliente de API** ([`src/api/BookingClient.ts`](src/api/BookingClient.ts)) que concentra rutas, cabeceras y autenticación.
- **Builder de datos** ([`src/data/bookingBuilder.ts`](src/data/bookingBuilder.ts)): datos válidos y aleatorios por defecto, y en cada prueba solo se sobrescribe lo necesario.
- **Fixtures con limpieza automática**: toda reserva creada en una prueba se elimina al terminar, para no dejar basura en una API compartida.
- **Pruebas independientes y paralelas**, con datos únicos por ejecución.
- **`test.step`** para que el ciclo CRUD se lea como un escenario en el reporte.
- **CI con GitHub Actions** en cada cambio y a diario, con el reporte HTML como artefacto.

## Estructura

```
├── openapi/restful-booker.yaml   # Contrato de la API
├── docs/defectos.md              # Reporte de defectos
├── src/
│   ├── api/BookingClient.ts      # Cliente de la API
│   ├── contract/openapi.ts       # Validación con AJV
│   └── data/                     # Tipos y builder de datos
└── tests/
    ├── fixtures/api.ts           # Fixtures, limpieza y matcher toMatchSchema
    └── api/                      # Specs por área
```

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior. No hace falta instalar navegadores.

```bash
npm install
npm test              # toda la suite
npm run test:smoke    # solo las pruebas @smoke
npm run report        # abre el último reporte HTML
```

> Las credenciales `admin` / `password123` son las públicas que publica la documentación de Restful-Booker. Se pueden cambiar con las variables `BOOKER_USER` y `BOOKER_PASSWORD`.

## Tecnologías

Playwright (API testing) · TypeScript · OpenAPI 3 · AJV · GitHub Actions

---

Hecho por **Arileidy Gutierrez**, QA Automation Engineer. También puedes ver mi suite E2E web: [qa-portfolio-playwright](https://github.com/ArisRivas/qa-portfolio-playwright).
