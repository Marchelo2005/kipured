# KipuRed v1.1 — Contrato de API REST

**Alcance congelado (SRS v1.1):** Planificación y simulación de cobertura Wi-Fi 2D (planos PNG/JPG, calibración métrica, muros con atenuación por banda, APs, modelo Multi-Wall e informe técnico PDF).
**Fuera de alcance:** Cableado estructurado, racks, precios, costos o IVA.

## Convenciones Generales

- **Base URL local:** `http://localhost:8080`
- **Autenticación:** Sesiones HTTP mediante cookie `JSESSIONID` (`fetch(..., { credentials: "include" })`).
- **CSRF:** Deshabilitado únicamente en `/api/**` para consumir con `fetch()` en JavaScript puro sin errores `403`.
- **Formato de fechas:** ISO-8601 (`YYYY-MM-DDTHH:mm:ss`).
- **Formato estándar de error (`400`, `401`, `403`, `404`, `409`):**

```json
{
  "error": "Descripción clara del error de validación o negocio"
}
```

---

## 0. Autenticación y Sesión (`AuthController` — Base común)

### `POST /api/auth/login` (Público)
Autentica un usuario activo contra `usuarios` (BCrypt) y guarda la sesión HTTP (`JSESSIONID`).

**Request:**
```json
{
  "email": "tecnico@kipured.com",
  "password": "Tecnico123*"
}
```

**Response `200 OK`:**
```json
{
  "id": 2,
  "nombre": "Técnico Prueba",
  "email": "tecnico@kipured.com",
  "rol": "TECNICO"
}
```

**Errores:** `400 Bad Request` (campos vacíos), `401 Unauthorized` (credenciales inválidas o usuario inactivo).

---

### `GET /api/auth/me` (Público en filtro, valida sesión internamente)
Devuelve los datos del usuario autenticado actualmente. Si no hay sesión activa responde `401`.

**Response `200 OK`:**
```json
{
  "id": 1,
  "nombre": "Administrador KipuRed",
  "email": "admin@kipured.com",
  "rol": "ADMIN"
}
```

---

### `POST /api/auth/logout` (Público)
Cierra la sesión HTTP e invalida la cookie `JSESSIONID`.

**Response `200 OK`:**
```json
{
  "message": "Sesión cerrada correctamente"
}
```

---

## 1. Gestión de Proyectos (`ProyectoController` — Carlos | RF-01)

**Roles permitidos:** `TECNICO`, `ADMIN`.

### `GET /api/proyectos`
Lista los proyectos del usuario autenticado ordenados por `actualizadoEn DESC`.

**Response `200 OK`:**
```json
[
  {
    "id": 10,
    "proyectoOrigenId": null,
    "nombre": "Cobertura Piso 2 - Clínica Central",
    "cliente": "Clínica Central S.A.",
    "tipoInmueble": "CLINICA",
    "ubicacion": "Quito, Av. República",
    "descripcion": "Planta de consultorios médicos.",
    "tienePlano": true,
    "calibrado": true,
    "creadoEn": "2026-12-28T10:15:00",
    "actualizadoEn": "2026-12-28T11:20:00"
  }
]
```

### `GET /api/proyectos/{id}`
Devuelve el detalle de un proyecto perteneciente al usuario autenticado.

**Response `200 OK`:** Objeto proyecto igual al elemento de la lista anterior.
**Errores:** `404 Not Found` si no existe o pertenece a otro usuario.

### `POST /api/proyectos`
Crea un proyecto nuevo. `tipoInmueble` debe ser uno de: `OFICINA`, `CLINICA`, `HOTEL`, `EDIFICIO`, `OTRO`.

**Request:**
```json
{
  "nombre": "Oficina Matriz Piso 3",
  "cliente": "Andina Tech",
  "tipoInmueble": "OFICINA",
  "ubicacion": "Guayaquil, Puerto Santa Ana",
  "descripcion": "Área abierta con 3 salas de reuniones."
}
```

**Response `201 Created`:**
```json
{
  "id": 11,
  "proyectoOrigenId": null,
  "nombre": "Oficina Matriz Piso 3",
  "cliente": "Andina Tech",
  "tipoInmueble": "OFICINA",
  "ubicacion": "Guayaquil, Puerto Santa Ana",
  "descripcion": "Área abierta con 3 salas de reuniones.",
  "tienePlano": false,
  "calibrado": false,
  "creadoEn": "2026-12-28T12:00:00",
  "actualizadoEn": "2026-12-28T12:00:00"
}
```

### `PUT /api/proyectos/{id}`
Actualiza los metadatos del proyecto.

**Request:** Mismo JSON que `POST /api/proyectos`.
**Response `200 OK`:** Objeto proyecto actualizado.

### `POST /api/proyectos/{id}/duplicar`
Duplica el proyecto (y opcionalmente copia su plano, muros y APs) registrando `proyectoOrigenId = {id}`.

**Request (opcional):**
```json
{
  "nombre": "Oficina Matriz Piso 3 (Escenario 5 GHz)"
}
```

**Response `201 Created`:** Nuevo proyecto creado con `"proyectoOrigenId": 11`.

### `DELETE /api/proyectos/{id}`
Elimina el proyecto y en cascada su plano, muros, APs, simulaciones e historial de informes.

**Response:** `204 No Content`.

---

## 2. Catálogos Técnicos (`AdminCatalogoController` — Karen | RF-08)

### Lectura para el Editor 2D (Roles: `TECNICO`, `ADMIN`)

#### `GET /api/catalogos/materiales`
Devuelve únicamente los materiales con `activo = true`.

**Response `200 OK`:**
```json
[
  {
    "id": 1,
    "nombre": "Vidrio",
    "colorHex": "#38BDF8",
    "grosorVisualPx": 2,
    "atenuacion24ghzDb": 2.00,
    "atenuacion5ghzDb": 3.00,
    "activo": true
  },
  {
    "id": 4,
    "nombre": "Hormigón armado",
    "colorHex": "#374151",
    "grosorVisualPx": 5,
    "atenuacion24ghzDb": 12.00,
    "atenuacion5ghzDb": 15.00,
    "activo": true
  }
]
```

#### `GET /api/catalogos/aps`
Devuelve únicamente los modelos de AP con `activo = true`.

**Response `200 OK`:**
```json
[
  {
    "id": 2,
    "marca": "TP-Link",
    "modelo": "Omada EAP610",
    "estandarWifi": "Wi-Fi 6 (802.11ax)",
    "potenciaTxDbm": 20.00,
    "gananciaAntenaDbi": 4.00,
    "soporta24ghz": true,
    "soporta5ghz": true,
    "activo": true
  }
]
```

### Administración de Materiales (Rol exclusivo: `ADMIN`)

- `GET /api/admin/materiales` — Lista todos los materiales (activos e inactivos).
- `POST /api/admin/materiales` — Crea un material nuevo (`201 Created`).
- `PUT /api/admin/materiales/{id}` — Edita un material existente (`200 OK`).
- `PATCH /api/admin/materiales/{id}/estado` — Cambia `activo` sin eliminar registros referenciados por muros históricos (`200 OK`).

**Request `POST` / `PUT /api/admin/materiales`:**
```json
{
  "nombre": "Bloque de hormigón liviano",
  "colorHex": "#6B7280",
  "grosorVisualPx": 4,
  "atenuacion24ghzDb": 9.50,
  "atenuacion5ghzDb": 12.00
}
```
*Validaciones BD:* `colorHex` formato `#RRGGBB`, `grosorVisualPx` entre `1` y `12`, atenuaciones entre `0.00` y `60.00` dB.

**Request `PATCH /api/admin/materiales/{id}/estado`:**
```json
{
  "activo": false
}
```

### Administración de Puntos de Acceso (Rol exclusivo: `ADMIN`)

- `GET /api/admin/aps` — Lista todos los modelos de AP (activos e inactivos).
- `POST /api/admin/aps` — Crea un modelo de AP (`201 Created`).
- `PUT /api/admin/aps/{id}` — Edita un modelo de AP (`200 OK`).
- `PATCH /api/admin/aps/{id}/estado` — Activa o desactiva lógicamente el modelo (`200 OK`).

**Request `POST` / `PUT /api/admin/aps`:**
```json
{
  "marca": "Ubiquiti",
  "modelo": "UniFi U6-Mesh",
  "estandarWifi": "Wi-Fi 6 (802.11ax)",
  "potenciaTxDbm": 22.00,
  "gananciaAntenaDbi": 3.00,
  "soporta24ghz": true,
  "soporta5ghz": true
}
```
*Validaciones BD:* `potenciaTxDbm` entre `1.00` y `36.00`, `gananciaAntenaDbi` entre `0.00` y `20.00`, al menos una banda (`soporta24ghz` o `soporta5ghz`) debe ser `true`.

---

## 3. Editor 2D: Plano, Calibración, Muros y APs (`PlanoEditorController` — Marcelo | RF-02 a RF-05)

**Roles permitidos:** `TECNICO`, `ADMIN`.

### `GET /api/proyectos/{proyectoId}/plano`
Retorna los datos del plano del proyecto (`404` si aún no se ha cargado imagen).

**Response `200 OK`:**
```json
{
  "id": 5,
  "proyectoId": 10,
  "nombreArchivo": "planta_piso2.png",
  "formato": "PNG",
  "urlImagen": "/api/planos/5/imagen",
  "tamanoBytes": 248320,
  "anchoPx": 1200,
  "altoPx": 800,
  "opacidadFondo": 0.85,
  "calibrado": true,
  "calX1": 100.0,
  "calY1": 720.0,
  "calX2": 500.0,
  "calY2": 720.0,
  "calLongitudM": 10.0,
  "pixelesPorMetro": 40.0
}
```

### `POST /api/proyectos/{proyectoId}/plano`
Sube o reemplaza la imagen del plano (`Content-Type: multipart/form-data`, campo `archivo`).
Validación estricta de formato `PNG`, `JPG` o `JPEG` (extensión + magic bytes).

**Response `201 Created`:** Objeto plano (igual al `GET`, con `calibrado: false`).

### `GET /api/planos/{planoId}/imagen`
Devuelve el binario de la imagen (`image/png` o `image/jpeg`) para dibujarlo en el `<canvas>`.

### `PUT /api/proyectos/{proyectoId}/plano/calibracion`
Guarda los 2 puntos de referencia y la longitud real en metros, calculando `pixelesPorMetro = hypot(x2 - x1, y2 - y1) / calLongitudM` y marcando `calibrado = true`.

**Request:**
```json
{
  "calX1": 100.0,
  "calY1": 720.0,
  "calX2": 500.0,
  "calY2": 720.0,
  "calLongitudM": 10.0
}
```

**Response `200 OK`:** Objeto plano actualizado con `pixelesPorMetro` calculado.

### `PUT /api/proyectos/{proyectoId}/plano/opacidad`
Actualiza la opacidad visual de fondo del plano (`0.10` a `1.00`).

**Request:**
```json
{
  "opacidadFondo": 0.75
}
```

### `GET /api/planos/{planoId}/muros`
Lista todos los muros del plano con metadatos de material para renderizado y simulación.

**Response `200 OK`:**
```json
[
  {
    "id": 101,
    "planoId": 5,
    "materialId": 3,
    "materialNombre": "Ladrillo",
    "colorHex": "#B91C1C",
    "grosorVisualPx": 4,
    "atenuacion24ghzDb": 8.00,
    "atenuacion5ghzDb": 10.00,
    "x1": 120.0,
    "y1": 80.0,
    "x2": 520.0,
    "y2": 80.0
  }
]
```

### `PUT /api/planos/{planoId}/muros`
Reemplaza atómicamente los muros del plano e invalida simulaciones vigentes (`esVigente = false`).

**Request:**
```json
{
  "muros": [
    { "materialId": 3, "x1": 120.0, "y1": 80.0, "x2": 520.0, "y2": 80.0 },
    { "materialId": 1, "x1": 520.0, "y1": 80.0, "x2": 520.0, "y2": 320.0 }
  ]
}
```

**Response `200 OK`:** Lista guardada con los IDs asignados.

### `GET /api/planos/{planoId}/aps`
Lista los Puntos de Acceso ubicados en el plano con sus parámetros radioeléctricos.

**Response `200 OK`:**
```json
[
  {
    "id": 21,
    "planoId": 5,
    "apCatalogoId": 2,
    "marca": "TP-Link",
    "modelo": "Omada EAP610",
    "estandarWifi": "Wi-Fi 6 (802.11ax)",
    "gananciaAntenaDbi": 4.00,
    "potenciaTxCatalogoDbm": 20.00,
    "potenciaTxCustomDbm": null,
    "etiqueta": "AP-01",
    "x": 310.5,
    "y": 240.0,
    "bandaActiva": "5GHz"
  }
]
```

### `POST /api/planos/{planoId}/aps`
Agrega un AP al plano (`etiqueta` única por plano, `bandaActiva` en `["2.4GHz", "5GHz"]`, `potenciaTxCustomDbm` opcional entre `1` y `36`).

**Request:**
```json
{
  "apCatalogoId": 2,
  "etiqueta": "AP-01",
  "x": 310.5,
  "y": 240.0,
  "bandaActiva": "5GHz",
  "potenciaTxCustomDbm": 21.00
}
```

**Response `201 Created`:** Objeto AP creado.

### `PUT /api/planos/{planoId}/aps/{apId}`
Actualiza posición, etiqueta, banda o potencia personalizada de un AP existente (`200 OK`).

### `DELETE /api/planos/{planoId}/aps/{apId}`
Elimina un AP del plano (`204 No Content`) e invalida simulaciones vigentes.

---

## 4. Simulaciones Multi-Wall e Informes PDF (`PlanoEditorController` — Jose | RF-06 y RF-07)

**Roles permitidos:** `TECNICO`, `ADMIN`.

### `POST /api/planos/{planoId}/simulaciones`
Guarda los parámetros y resultados de cobertura calculados por el motor Multi-Wall en el cliente. Marca `esVigente = false` en simulaciones anteriores del mismo plano y `esVigente = true` en la nueva.

**Request:**
```json
{
  "bandaSimulada": "5GHz",
  "margenSeguridadDb": 2.00,
  "tamanoCeldaPx": 8,
  "umbralOptimoDbm": -65.00,
  "umbralMedioDbm": -75.00,
  "pctCoberturaOptima": 68.45,
  "pctCoberturaMedia": 21.30,
  "pctZonasMuertas": 10.25,
  "totalAps": 2,
  "totalMuros": 12,
  "tiempoCalculoMs": 42
}
```

**Response `201 Created`:**
```json
{
  "id": 34,
  "planoId": 5,
  "bandaSimulada": "5GHz",
  "margenSeguridadDb": 2.00,
  "tamanoCeldaPx": 8,
  "umbralOptimoDbm": -65.00,
  "umbralMedioDbm": -75.00,
  "pctCoberturaOptima": 68.45,
  "pctCoberturaMedia": 21.30,
  "pctZonasMuertas": 10.25,
  "totalAps": 2,
  "totalMuros": 12,
  "tiempoCalculoMs": 42,
  "esVigente": true,
  "ejecutadoEn": "2026-12-28T13:05:11"
}
```

### `GET /api/planos/{planoId}/simulaciones/vigente`
Devuelve la simulación vigente actual del plano (`404` si no existe ninguna vigente).

### `POST /api/proyectos/{proyectoId}/informes`
Registra en `informes_pdf` la auditoría de un informe técnico PDF exportado con jsPDF + AutoTable.

**Request:**
```json
{
  "simulacionId": 34,
  "nombreArchivo": "KipuRed_ClinicaCentral_5GHz_2026-12-28.pdf"
}
```

**Response `201 Created`:**
```json
{
  "id": 9,
  "proyectoId": 10,
  "simulacionId": 34,
  "usuarioId": 2,
  "nombreArchivo": "KipuRed_ClinicaCentral_5GHz_2026-12-28.pdf",
  "generadoEn": "2026-12-28T13:07:02"
}
```

### `GET /api/proyectos/{proyectoId}/informes`
Lista el historial de informes PDF generados para el proyecto ordenados por `generadoEn DESC`.
