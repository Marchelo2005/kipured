# KipuRed v1.1 — Simulador de Cobertura Wi-Fi 2D

Aplicación web para la **planificación y simulación de cobertura Wi-Fi 2D** basada en el modelo **Multi-Wall** (FSPL + pérdidas por atenuación de muros en 2.4 GHz y 5 GHz).

- **Alcance congelado (SRS v1.1):** Planos PNG/JPG, calibración métrica, trazado de muros por material, ubicación de Puntos de Acceso, simulación Multi-Wall en cuadrícula discreta e informe técnico PDF. *(Fuera de alcance: cableado, racks, precios, costos o IVA).*
- **Stack único:** Java 17, Spring Boot 4.2.0, PostgreSQL 14+, HTML5, CSS3 y JavaScript puro (servido desde `backend/src/main/resources/static/`).

---

## Guía Rápida de Arranque (5 Pasos)

### Requisitos previos
- **JDK 17** instalado (`java -version`).
- **PostgreSQL 14+** en ejecución local (`localhost:5432`).
- **Git** instalado.

### Paso 1 — Clonar el repositorio y elegir la rama de desarrollo
```bash
git clone <URL_DEL_REPOSITORIO>
cd kipured
git checkout dev
```
*(Para tu módulo, crea siempre una rama feature desde `dev`, por ejemplo `git checkout -b feature/carlos-proyectos`.)*

### Paso 2 — Crear la base de datos y cargar esquema + datos semilla
En `psql` o pgAdmin 4, crea la base de datos `kipured_db` y ejecuta los scripts en orden:

```bash
createdb -U postgres kipured_db
psql -U postgres -d kipured_db -f database/schema.sql
psql -U postgres -d kipured_db -f database/seed.sql
```

Esto crea las 9 tablas relacionales y carga los 4 materiales base y los 5 modelos de AP en los catálogos técnicos.

### Paso 3 — Configurar `application.properties` local
Copia la plantilla de configuración y coloca tu contraseña local de PostgreSQL (este archivo está en `.gitignore` para no subir credenciales):

**Windows (PowerShell):**
```powershell
Copy-Item backend\src\main\resources\application.properties.example backend\src\main\resources\application.properties
```

**Linux / macOS:**
```bash
cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties
```

Edita `backend/src/main/resources/application.properties` y reemplaza `TU_CONTRASENA_LOCAL` por la contraseña de tu usuario `postgres`.

### Paso 4 — Compilar y ejecutar Spring Boot
Desde la carpeta `backend/`:

**Windows (PowerShell / CMD):**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
cd backend
./mvnw spring-boot:run
```

Al arrancar:
1. Hibernate ejecutará `spring.jpa.hibernate.ddl-auto=validate` y verificará que las 9 entidades coincidan 100% con `database/schema.sql`.
2. `DataSeeder` creará automáticamente los 2 usuarios iniciales (cifrados con BCrypt) si aún no existen:
   - **ADMIN:** `admin@kipured.com` / `Admin123*`
   - **TECNICO:** `tecnico@kipured.com` / `Tecnico123*`

### Paso 5 — Verificar el acceso y la PoC aislada
1. Abre en tu navegador: **`http://localhost:8080/login.html`** e inicia sesión con cualquiera de las dos cuentas anteriores (redirige automáticamente a `admin.html` o `proyectos.html` según el rol).
2. Para probar el motor matemático de forma aislada sin backend (R-04), abre directamente **`poc/index.html`** en tu navegador.
3. Antes de implementar tu módulo, revisa las rutas y JSON acordados en **[`docs/API_CONTRACT.md`](docs/API_CONTRACT.md)**.

---

## Mapa de Territorio por Integrante (Cero Conflictos en Git)

| Integrante | Módulo (SRS v1.1) | Backend (`com.kipured.backend`) | Frontend (`static/`) |
| :--- | :--- | :--- | :--- |
| **Carlos** | RF-01: Gestión de Proyectos | `controller/ProyectoController.java` | `proyectos.html`, `js/proyectos.js` |
| **Karen** | RF-08: Catálogos Técnicos (Admin) | `controller/AdminCatalogoController.java` | `admin.html`, `js/admin.js` |
| **Marcelo** | RF-02 a RF-05: Plano, Calibración, Muros y APs | `controller/PlanoEditorController.java` | `editor.html`, `js/editor.js`, `js/visor2d.js` |
| **Jose** | RF-06 y RF-07: Motor Multi-Wall e Informe PDF | `controller/PlanoEditorController.java` (sección simulaciones/informes) | `editor.html`, `js/editor.js`, `js/visor2d.js`, `poc/` |

> **Regla del equipo:** No modificar `pom.xml`, `SecurityConfig.java`, `AuthController.java`, `DataSeeder.java` ni `static/js/api.js` sin acordarlo antes con todo el equipo.
