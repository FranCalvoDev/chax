# Chax API

API REST de **Chax**, una app para que los equipos se organicen en **espacios de trabajo** con **canales** y **mensajes**.
Está hecha con Node.js, Express 5 y MongoDB (Mongoose).

- **Deploy:** [https://chax-api.vercel.app](https://chax-api.vercel.app) (probar con [`/api/health`](https://chax-api.vercel.app/api/health))
- **Frontend:** [https://chax-cxcw.vercel.app](https://chax-cxcw.vercel.app)
- **Colección de Postman:** [`docs/chax-api.postman_collection.json`](docs/chax-api.postman_collection.json). Importarla en Postman; la variable `baseUrl` apunta a la API desplegada (para probar en local, cambiarla a `http://localhost:3000`).

## Tecnologías

| Uso | Herramienta |
| --- | --- |
| Servidor HTTP | Express 5 |
| Base de datos | MongoDB 7.0.48 (local o Atlas) + Mongoose |
| Contraseñas | bcrypt (12 rondas) |
| Autenticación | JSON Web Tokens (Bearer) con expiración |
| Emails | Nodemailer (Gmail con contraseña de aplicación) |
| Configuración | dotenv |
| Tests | `node:test` + Supertest + mongodb-memory-server |

## Arquitectura

El código está organizado en capas. Cada una tiene una única responsabilidad:

```
src/
├── routes/         Define URL + método y encadena los middlewares de cada endpoint
├── controllers/    Lee la request, llama al service y arma la response (sólo HTTP)
├── services/       Lógica de negocio: reglas, permisos por rol, tokens, envío de mails
├── repositories/   Único acceso a la base de datos (consultas Mongoose)
├── models/         Esquemas de Mongoose: User, Workspace, Membership, Channel, Message
├── middlewares/    CORS, validación de input, auth JWT, acceso a workspace, errores
├── validation/     Reglas de validación de cada endpoint
├── config/         Variables de entorno, conexión a MongoDB y transporte de mails
├── utils/          Errores HTTP, JWT, bcrypt, serializadores y plantillas de email
├── app.js          Arma la app de Express
└── server.js       Punto de entrada (local y Vercel)
```

Flujo de una request: `route → middlewares (auth, validate, permisos) → controller → service → repository → MongoDB`.

### Modelo de datos

```
User ──< Membership >── Workspace ──< Channel ──< Message
                (rol)                                  └── author → User
```

- **Workspace** (entidad principal): `name`, `description`, `owner → User`.
- **Channel** (entidad relacionada): `name` (único por workspace), `description`, `workspace → Workspace`, `createdBy → User`.
- **Membership**: une `User` y `Workspace` con un `role` (`owner` | `admin` | `member`).
- **Message**: `content`, `channel → Channel`, `author → User`, `edited`.

Las relaciones usan `ObjectId` con `ref` y `populate` (por ejemplo, el autor de cada mensaje o el usuario de cada miembro).

### Middlewares

| Middleware | Archivo | Qué hace |
| --- | --- | --- |
| CORS | `middlewares/cors.js` | Lista blanca de orígenes (`CORS_ORIGINS`) |
| Validación de input | `middlewares/validate.js` | Valida y normaliza body, params y query. Descarta campos no declarados (evita inyección de operadores como `$gt`). Responde 400 con el error de cada campo |
| Autenticación JWT | `middlewares/require-auth.js` | Exige `Authorization: Bearer <token>` y verifica firma, expiración, propósito y que el usuario siga activo |
| Acceso a workspace | `middlewares/workspace-access.js` | Verifica membresía y rol (`loadWorkspace('owner', 'admin')`) |
| Errores centralizados | `middlewares/error-handler.js` | Todas las respuestas de error tienen el formato `{ ok: false, message, code?, details? }` |

### Seguridad

- Contraseñas hasheadas con **bcrypt**: el hash nunca sale de la API (`select: false`).
- JWT con **expiración** y un campo `purpose`: un token de verificación no sirve como sesión, y al revés tampoco.
- **Verificación de email obligatoria** antes del primer login.
- Restablecer la contraseña invalida el link usado y **cierra todas las sesiones abiertas** (`tokenVersion`).
- Las respuestas de "reenviar verificación" y "olvidé mi contraseña" son iguales exista o no la cuenta, para que no se pueda averiguar qué emails están registrados.
- Mismo mensaje de error si el email no existe o si la contraseña es incorrecta.
- Límite de 100 kB en el body y cabeceras `nosniff`, `X-Frame-Options` y `Referrer-Policy`.

## Instalación local

Requisitos: Node.js 20 o superior y [MongoDB Community 7.0.48](https://www.mongodb.com/try/download/community) corriendo en `127.0.0.1:27017` (o una URI de Atlas).

```bash
cd backend
npm install
cp .env.example .env    # completar los valores
npm run dev             # http://localhost:3000
```

**Para probar sin instalar MongoDB**, `npm run dev:memory` levanta la API con un MongoDB 7.0.48 temporal en memoria. Si no hay Gmail configurado, los links de verificación y de recuperación se muestran por consola.

### Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `MONGODB_URI` | Sí en producción | URI de conexión de MongoDB. En desarrollo, por defecto `mongodb://127.0.0.1:27017` (MongoDB 7.0.48 local) |
| `MONGODB_DB_NAME` | No (`chax`) | Nombre de la base |
| `JWT_SECRET` | Sí | Secreto para firmar los JWT (en producción, 32 caracteres como mínimo) |
| `JWT_EXPIRES_IN` | No (`1d`) | Duración de la sesión |
| `FRONTEND_URL` | Sí en producción | URL del frontend, se usa en los links de los mails |
| `CORS_ORIGINS` | No (`FRONTEND_URL`) | Orígenes permitidos, separados por coma |
| `GMAIL_USER` | Sí en producción | Cuenta de Gmail que envía los mails |
| `GMAIL_APP_PASSWORD` | Sí en producción | [Contraseña de aplicación](https://myaccount.google.com/apppasswords) de esa cuenta |
| `MAIL_FROM_NAME` | No (`Chax`) | Nombre del remitente |
| `PORT` | No (`3000`) | Puerto local |

### Tests

```bash
npm test
```

Son 25 tests de integración contra un MongoDB 7.0.48 en memoria (`mongodb-memory-server` descarga ese binario la primera vez). Cubren registro, verificación, login, expiración del JWT, recuperación de contraseña, CORS, validación, permisos por rol, el CRUD de las cuatro entidades y el borrado en cascada.

## Endpoints

Base URL: `/api`. 🔒 = requiere `Authorization: Bearer <token>`.

Todas las respuestas tienen el formato `{ ok, message?, data? }`. Las de error son `{ ok: false, message, code?, details? }`.

### Auth

| Método | Ruta | Body / Query | Descripción |
| --- | --- | --- | --- |
| POST | `/auth/register` | `{ name, email, password }` | Crea la cuenta y envía el mail de verificación. **201** |
| GET | `/auth/verify-email` | `?token=` | Verifica el email con el token del mail |
| POST | `/auth/resend-verification` | `{ email }` | Reenvía el mail de verificación |
| POST | `/auth/login` | `{ email, password }` | Devuelve `{ token, user }`. **401** si las credenciales son inválidas, **403** si el email no está verificado |
| POST | `/auth/forgot-password` | `{ email }` | Envía el link para restablecer la contraseña |
| POST | `/auth/reset-password` | `{ token, password }` | Cambia la contraseña |

### Usuario

| Método | Ruta | Body | Descripción |
| --- | --- | --- | --- |
| GET 🔒 | `/users/me` | | Datos del usuario autenticado |
| PUT 🔒 | `/users/me` | `{ name }` | Actualiza el nombre |

### Workspaces (entidad principal)

| Método | Ruta | Rol | Body | Descripción |
| --- | --- | --- | --- | --- |
| GET 🔒 | `/workspaces` | | | Mis workspaces, con rol, cantidad de miembros y de canales |
| POST 🔒 | `/workspaces` | | `{ name, description? }` | Crea el workspace, la membresía owner y el canal `#general`. **201** |
| GET 🔒 | `/workspaces/:workspaceId` | miembro | | Detalle |
| PUT 🔒 | `/workspaces/:workspaceId` | owner, admin | `{ name?, description? }` | Edita |
| DELETE 🔒 | `/workspaces/:workspaceId` | owner | | Elimina en cascada canales, mensajes y membresías |

### Miembros

| Método | Ruta | Rol | Body | Descripción |
| --- | --- | --- | --- | --- |
| GET 🔒 | `/workspaces/:workspaceId/members` | miembro | | Lista los miembros (con `populate` del usuario) |
| POST 🔒 | `/workspaces/:workspaceId/members` | owner, admin | `{ email, role? }` | Agrega un usuario registrado y le avisa por mail. **201**, **409** si ya es miembro |
| PUT 🔒 | `/workspaces/:workspaceId/members/:memberId` | owner | `{ role }` | Cambia el rol (`admin` / `member`) |
| DELETE 🔒 | `/workspaces/:workspaceId/members/:memberId` | ver nota | | Quita a un miembro, o sale del workspace si es uno mismo |

> owner puede quitar a cualquiera; admin sólo a miembros con rol `member`; cualquiera puede salir, excepto el owner.

### Canales (entidad relacionada)

| Método | Ruta | Rol | Body | Descripción |
| --- | --- | --- | --- | --- |
| GET 🔒 | `/workspaces/:workspaceId/channels` | miembro | | Lista los canales |
| POST 🔒 | `/workspaces/:workspaceId/channels` | owner, admin | `{ name, description? }` | Crea un canal. **201**, **409** si el nombre ya existe |
| GET 🔒 | `/workspaces/:workspaceId/channels/:channelId` | miembro | | Detalle |
| PUT 🔒 | `/workspaces/:workspaceId/channels/:channelId` | owner, admin | `{ name?, description? }` | Edita |
| DELETE 🔒 | `/workspaces/:workspaceId/channels/:channelId` | owner, admin | | Elimina el canal y sus mensajes |

### Mensajes

| Método | Ruta | Permiso | Body / Query | Descripción |
| --- | --- | --- | --- | --- |
| GET 🔒 | `.../channels/:channelId/messages` | miembro | `?limit=1-100&before=ISO` | Mensajes en orden cronológico |
| POST 🔒 | `.../channels/:channelId/messages` | miembro | `{ content }` | Envía un mensaje. **201** |
| PUT 🔒 | `.../messages/:messageId` | autor | `{ content }` | Edita (queda `edited: true`) |
| DELETE 🔒 | `.../messages/:messageId` | autor, owner, admin | | Elimina |

### Códigos de error

| Código | Cuándo |
| --- | --- |
| 400 | Datos inválidos (`details` lista los errores de cada campo), JSON mal formado, id inválido, token de mail inválido o vencido |
| 401 | Falta el token de sesión, o es inválido o está vencido |
| 403 | Email sin verificar, el usuario no es miembro o su rol no alcanza, origen bloqueado por CORS |
| 404 | El recurso o la ruta no existen |
| 409 | Email ya registrado, miembro duplicado, nombre de canal repetido |
| 502 | Falló el envío del mail |
| 500 | Error inesperado |

## Deploy en Vercel

1. Importar el repositorio en Vercel con **Root Directory = `backend`** y el preset **Express**. `vercel.json` ya está configurado.
2. Cargar las variables de entorno de la tabla de arriba, con `NODE_ENV=production`, `FRONTEND_URL=https://chax-cxcw.vercel.app` y `CORS_ORIGINS=https://chax-cxcw.vercel.app`.
3. En MongoDB Atlas, permitir el acceso desde cualquier IP (`0.0.0.0/0`), porque Vercel no tiene IPs fijas.
4. Probar con `GET https://chax-api.vercel.app/api/health`.

Cada cambio de variables de entorno requiere un **Redeploy** para aplicarse.

## Autoría y licencia

Desarrollado por **franciscocalvo.dev** ([@FranCalvoDev](https://github.com/FranCalvoDev)) como trabajo integrador final.
Licencia [MIT](../LICENSE) © 2026 franciscocalvo.dev.
