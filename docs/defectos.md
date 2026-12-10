# Reporte de defectos: Restful-Booker

**Aplicación:** Restful-Booker, una API pública de práctica (https://restful-booker.herokuapp.com)
**Contrato de referencia:** [`openapi/restful-booker.yaml`](../openapi/restful-booker.yaml)
**Pruebas automatizadas que los reproducen:** [`tests/api/known-defects.spec.ts`](../tests/api/known-defects.spec.ts)

> Restful-Booker contiene errores a propósito para practicar. Aquí los documento como lo haría en un proyecto real, con pasos, resultado esperado y resultado obtenido.

## Resumen

| ID | Título | Endpoint | Severidad | Prioridad |
|---|---|---|---|---|
| DEF-01 | Crear una reserva sin campos obligatorios provoca un error 500 | `POST /booking` | Alta | Alta |
| DEF-02 | Se acepta un precio no numérico y se guarda como `null` | `POST /booking` | Alta | Alta |
| DEF-03 | Se acepta una fecha de salida anterior a la de entrada | `POST /booking` | Media | Alta |
| DEF-04 | Se acepta una fecha inválida y se guarda como `0NaN-aN-aN` | `POST /booking` | Alta | Alta |
| DEF-05 | Se acepta un precio negativo | `POST /booking` | Media | Media |
| DEF-06 | Las credenciales incorrectas responden 200 en lugar de 401 | `POST /auth` | Media | Media |
| DEF-07 | Un borrado exitoso responde `201 Created` | `DELETE /booking/{id}` | Baja | Baja |
| DEF-08 | Borrar una reserva inexistente responde 405 en lugar de 404 | `DELETE /booking/{id}` | Baja | Baja |

**Severidad:** impacto en el sistema. **Prioridad:** urgencia de corrección.

---

### DEF-01 · Crear una reserva sin campos obligatorios provoca un error 500

- **Severidad:** Alta · **Prioridad:** Alta
- **Pasos para reproducir:**
  1. Enviar `POST /booking` con el cuerpo `{"firstname": "SoloNombre"}`.
- **Resultado esperado:** `400 Bad Request` con un mensaje que indique los campos faltantes.
- **Resultado obtenido:** `500 Internal Server Error` con el texto plano `Internal Server Error`.
- **Impacto:** un error de validación del cliente se presenta como una falla del servidor. Esto dificulta el diagnóstico y dispara alertas de monitoreo falsas.

### DEF-02 · Se acepta un precio no numérico y se guarda como `null`

- **Severidad:** Alta · **Prioridad:** Alta
- **Pasos para reproducir:**
  1. Enviar `POST /booking` con una reserva válida, pero con `"totalprice": "cien"`.
  2. Consultar la reserva con `GET /booking/{id}`.
- **Resultado esperado:** `400 Bad Request`.
- **Resultado obtenido:** `200 OK`. La reserva se guarda con `"totalprice": null`, lo que además rompe el contrato en las consultas posteriores (`/totalprice must be integer`).
- **Impacto:** se guardan reservas sin precio, con riesgo para la facturación.

### DEF-03 · Se acepta una fecha de salida anterior a la de entrada

- **Severidad:** Media · **Prioridad:** Alta
- **Pasos para reproducir:**
  1. Enviar `POST /booking` con `"checkin": "2027-03-15"` y `"checkout": "2027-03-10"`.
- **Resultado esperado:** `400 Bad Request`.
- **Resultado obtenido:** `200 OK` y la reserva se guarda.
- **Impacto:** reservas imposibles que afectan a la disponibilidad y a los reportes.

### DEF-04 · Se acepta una fecha inválida y se guarda como `0NaN-aN-aN`

- **Severidad:** Alta · **Prioridad:** Alta
- **Pasos para reproducir:**
  1. Enviar `POST /booking` con `"checkin": "no-es-fecha"`.
- **Resultado esperado:** `400 Bad Request`.
- **Resultado obtenido:** `200 OK`, con `"checkin": "0NaN-aN-aN"` guardado.
- **Impacto:** quedan datos corruptos en la base de datos.

### DEF-05 · Se acepta un precio negativo

- **Severidad:** Media · **Prioridad:** Media
- **Pasos para reproducir:**
  1. Enviar `POST /booking` con `"totalprice": -50`.
- **Resultado esperado:** `400 Bad Request`, porque el contrato define `minimum: 0`.
- **Resultado obtenido:** `200 OK`.

### DEF-06 · Las credenciales incorrectas responden 200 en lugar de 401

- **Severidad:** Media · **Prioridad:** Media
- **Pasos para reproducir:**
  1. Enviar `POST /auth` con `{"username": "admin", "password": "incorrecta"}`.
- **Resultado esperado:** `401 Unauthorized`.
- **Resultado obtenido:** `200 OK` con `{"reason": "Bad credentials"}`.
- **Impacto:** los clientes que solo miran el código HTTP interpretan el intento como un inicio de sesión exitoso.

### DEF-07 · Un borrado exitoso responde `201 Created`

- **Severidad:** Baja · **Prioridad:** Baja
- **Pasos para reproducir:**
  1. Obtener un token y enviar `DELETE /booking/{id}` sobre una reserva existente.
- **Resultado esperado:** `204 No Content` (o `200 OK`).
- **Resultado obtenido:** `201 Created`.

### DEF-08 · Borrar una reserva inexistente responde 405 en lugar de 404

- **Severidad:** Baja · **Prioridad:** Baja
- **Pasos para reproducir:**
  1. Obtener un token y enviar `DELETE /booking/999999999`.
- **Resultado esperado:** `404 Not Found`.
- **Resultado obtenido:** `405 Method Not Allowed`.

---

## Cómo se mantienen estos defectos en la suite

Cada defecto tiene una prueba que comprueba el comportamiento **correcto** y está marcada con `test.fail()`:

- Mientras el defecto exista, la prueba falla como se espera y la suite sigue en verde.
- Si el defecto se corrige, Playwright avisa de que la prueba pasó inesperadamente. Ese aviso es la señal para cerrar el defecto y quitar la marca.
