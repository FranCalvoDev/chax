# Chax API

Esta es la API de **Chax**, la app de mensajería por canales que hice como trabajo integrador. Está hecha con Node.js, Express 5 y MongoDB (Mongoose).

- **API desplegada:** [chax-api.vercel.app](https://chax-api.vercel.app). Para ver que está viva: [`/api/health`](https://chax-api.vercel.app/api/health)
- **Frontend:** [chax-cxcw.vercel.app](https://chax-cxcw.vercel.app) ([README](../frontend/README.md))
- **Postman:** [`docs/chax-api.postman_collection.json`](docs/chax-api.postman_collection.json). Ver [cómo usarla](#postman)

## Qué usé

| Para qué | Qué |
| --- | --- |
| Servidor | Express 5 |
| Base de datos | MongoDB 7 + Mongoose (local o Atlas) |
| Contraseñas | bcrypt (12 rondas) |
| Sesión | JWT por header `Authorization: Bearer <token>`, con vencimiento |
| Mails | Nodemailer con Gmail (contraseña de aplicación) |
| Configuración | dotenv |
| Tests | `node:test` + Supertest + mongodb-memory-server |

## Cómo está organizado

Separé el código en capas y cada una hace una sola cosa:

```
src/
├── routes/         URL + método de cada endpoint y qué middlewares pasa
├── controllers/    Leen la request, llaman al service y arman la respuesta
├── services/       La lógica: reglas, permisos por rol, tokens y mails
├── repositories/   Lo único que habla con la base de datos
├── models/         Esquemas de Mongoose
├── middlewares/    CORS, validación, auth JWT, acceso al espacio y errores
├── validation/     Reglas de validación de cada endpoint
├── config/         Variables de entorno, conexión a MongoDB y mailer
├── utils/          Errores HTTP, JWT, bcrypt y plantillas de los mails
├── app.js          Arma la app de Express
└── server.js       Punto de entrada (local y Vercel)
```

Una request recorre: `route → middlewares → controller → service → repository → MongoDB`.

### Datos

```
User ──< Membership >── Workspace ──< Channel ──< Message
            (rol)                                    └── author → User
```

- **Workspace** (entidad principal): nombre, descripción y owner.
- **Channel** (entidad relacionada): nombre (no se repite dentro del mismo espacio), descripción, a qué espacio pertenece y quién lo creó.
- **Membership**: une a un usuario con un espacio y guarda su rol (`owner`, `admin` o `member`).
- **Message**: texto, canal, autor y si fue editado.

Las relaciones son `ObjectId` con `ref`, y uso `populate` para traer, por ejemplo, el autor de cada mensaje. Si borro un espacio, se borran también sus canales, mensajes y membresías.

### Middlewares

| Middleware | Archivo | Qué hace |
| --- | --- | --- |
| CORS | `middlewares/cors.js` | Sólo acepta pedidos de los orígenes de `CORS_ORIGINS` |
| Validación | `middlewares/validate.js` | Valida body, params y query, y descarta campos de más (así nadie puede mandar cosas como `{ "$gt": "" }`). Si algo está mal, responde 400 con el error de cada campo |
| Auth JWT | `middlewares/require-auth.js` | Pide el token, revisa firma, vencimiento y que el usuario siga existiendo |
| Acceso al espacio | `middlewares/workspace-access.js` | Revisa que seas miembro y que tu rol alcance |
| Errores | `middlewares/error-handler.js` | Todos los errores salen con el mismo formato: `{ ok: false, message, code?, details? }` |

### Seguridad

- Las contraseñas se guardan con bcrypt y el hash nunca sale en una respuesta.
- Los JWT vencen y tienen un "propósito": el token del mail de verificación no sirve para iniciar sesión, y al revés tampoco.
- No se puede iniciar sesión sin confirmar el email.
- Al cambiar la contraseña con el link de recuperación, el link deja de servir y se cierran todas las sesiones abiertas.
- "Reenviar verificación" y "Olvidé mi contraseña" responden lo mismo exista o no la cuenta, para que nadie pueda averiguar qué emails están registrados.
- El login da el mismo error si el email no existe o si la contraseña está mal.
- Límite de 100 kB por request y cabeceras de seguridad (`nosniff`, `X-Frame-Options`, `Referrer-Policy`).

## Cómo correrla

Necesitás Node.js 20 o superior.

```bash
cd backend
npm install
cp .env.example .env    # completá los valores (ver tabla de abajo)
npm run dev             # http://localhost:3000
```

**Sin instalar MongoDB:** `npm run dev:memory` levanta la API con una base temporal en memoria (se borra al cortarla). Si no configurás Gmail, los mails no se envían y el link de verificación o de recuperación aparece en la consola.

### Variables de entorno

| Variable | ¿Obligatoria? | Para qué |
| --- | --- | --- |
| `MONGODB_URI` | En producción | Conexión a MongoDB. En local usa `mongodb://127.0.0.1:27017` |
| `MONGODB_DB_NAME` | No (`chax`) | Nombre de la base |
| `JWT_SECRET` | Sí | Clave para firmar los tokens (en producción, 32 caracteres o más) |
| `JWT_EXPIRES_IN` | No (`1d`) | Cuánto dura la sesión |
| `FRONTEND_URL` | En producción | URL del frontend, para armar los links de los mails |
| `CORS_ORIGINS` | No (usa `FRONTEND_URL`) | Orígenes permitidos, separados por coma |
| `GMAIL_USER` | En producción | Cuenta de Gmail que manda los mails |
| `GMAIL_APP_PASSWORD` | En producción | [Contraseña de aplicación](https://myaccount.google.com/apppasswords) de esa cuenta |
| `MAIL_FROM_NAME` | No (`Chax`) | Nombre que aparece como remitente |
| `PORT` | No (`3000`) | Puerto local |

### Tests

```bash
npm test
```

Son 25 tests que corren contra una base MongoDB en memoria, así que no tocan datos reales. Prueban:
- registro, verificación de email, login y vencimiento del token;
- recuperación de contraseña;
- CORS, validación e intentos de inyección;
- permisos por rol;
- el CRUD de espacios, canales, miembros y mensajes;
- el borrado en cascada.

## Endpoints

Todas las rutas empiezan con `/api`. Las de `/users` y `/workspaces` necesitan el header `Authorization: Bearer <token>` (el token sale del login).

Las respuestas tienen la forma `{ ok, message?, data? }`, y los errores `{ ok: false, message, code?, details? }`.

### Cuenta

| Método | Ruta | Body / Query | Qué hace |
| --- | --- | --- | --- |
| GET | `/health` | | Responde si la API está viva |
| POST | `/auth/register` | `{ name, email, password }` | Crea la cuenta y manda el mail de verificación. **201** |
| GET | `/auth/verify-email` | `?token=` | Confirma el email con el token del link del mail |
| POST | `/auth/resend-verification` | `{ email }` | Vuelve a mandar el mail de verificación |
| POST | `/auth/login` | `{ email, password }` | Devuelve `{ token, user }`. **401** si los datos están mal, **403** si falta confirmar el email |
| POST | `/auth/forgot-password` | `{ email }` | Manda el link para cambiar la contraseña |
| POST | `/auth/reset-password` | `{ token, password }` | Cambia la contraseña |

### Mi usuario

| Método | Ruta | Body | Qué hace |
| --- | --- | --- | --- |
| GET | `/users/me` | | Mis datos |
| PUT | `/users/me` | `{ name }` | Cambia mi nombre |

### Espacios de trabajo (entidad principal)

| Método | Ruta | Quién puede | Body | Qué hace |
| --- | --- | --- | --- | --- |
| GET | `/workspaces` | | | Mis espacios, con mi rol y la cantidad de miembros y canales |
| POST | `/workspaces` | | `{ name, description? }` | Crea el espacio (quedo como owner) con el canal `#general`. **201** |
| GET | `/workspaces/:workspaceId` | miembros | | Detalle |
| PUT | `/workspaces/:workspaceId` | owner, admin | `{ name?, description? }` | Edita |
| DELETE | `/workspaces/:workspaceId` | owner | | Lo borra junto con sus canales, mensajes y miembros |

### Miembros

| Método | Ruta | Quién puede | Body | Qué hace |
| --- | --- | --- | --- | --- |
| GET | `/workspaces/:workspaceId/members` | miembros | | Lista los miembros con sus datos |
| POST | `/workspaces/:workspaceId/members` | owner, admin | `{ email, role? }` | Suma a alguien que ya tiene cuenta y le avisa por mail. **201**, o **409** si ya estaba |
| PUT | `/workspaces/:workspaceId/members/:memberId` | owner | `{ role }` | Cambia el rol (`admin` o `member`) |
| DELETE | `/workspaces/:workspaceId/members/:memberId` | ver abajo | | Quita a alguien, o me saca a mí del espacio |

El owner puede quitar a cualquiera; un admin, sólo a quienes tienen rol `member`. Cualquiera puede irse, menos el owner.

### Canales (entidad relacionada)

| Método | Ruta | Quién puede | Body | Qué hace |
| --- | --- | --- | --- | --- |
| GET | `/workspaces/:workspaceId/channels` | miembros | | Lista los canales |
| POST | `/workspaces/:workspaceId/channels` | owner, admin | `{ name, description? }` | Crea un canal. **201**, o **409** si el nombre ya existe |
| GET | `/workspaces/:workspaceId/channels/:channelId` | miembros | | Detalle |
| PUT | `/workspaces/:workspaceId/channels/:channelId` | owner, admin | `{ name?, description? }` | Edita |
| DELETE | `/workspaces/:workspaceId/channels/:channelId` | owner, admin | | Borra el canal y sus mensajes |

### Mensajes

Ruta base: `/workspaces/:workspaceId/channels/:channelId/messages`

| Método | Ruta | Quién puede | Body / Query | Qué hace |
| --- | --- | --- | --- | --- |
| GET | `/` | miembros | `?limit=1-100&before=<fecha ISO>` | Mensajes en orden, del más viejo al más nuevo |
| POST | `/` | miembros | `{ content }` | Manda un mensaje. **201** |
| PUT | `/:messageId` | el autor | `{ content }` | Edita (queda marcado como editado) |
| DELETE | `/:messageId` | el autor, owner o admin | | Borra |

### Códigos de error

| Código | Cuándo |
| --- | --- |
| 400 | Datos inválidos (en `details` va el error de cada campo), JSON mal armado, id inválido, link de mail vencido o inválido |
| 401 | Falta el token, o es inválido o está vencido |
| 403 | Email sin confirmar, no sos miembro, tu rol no alcanza, o el origen no está permitido por CORS |
| 404 | No existe el recurso o la ruta |
| 409 | Email ya registrado, miembro repetido o nombre de canal repetido |
| 502 | No se pudo mandar el mail |
| 500 | Error inesperado |

## Postman

1. Importá [`docs/chax-api.postman_collection.json`](docs/chax-api.postman_collection.json).
2. En las variables de la colección, `baseUrl` apunta a la API desplegada. Para probar en local, cambiala a `http://localhost:3000`. Poné tu email en `email`.
3. Corré **Register**, abrí el mail y copiá el token del link (lo que va después de `?token=`) en la variable `verifyToken`. Después corré **Verify email** y **Login**: el login guarda el token solo y los demás requests ya lo usan.
4. Los requests de crear guardan solos los ids (`workspaceId`, `channelId`, etc.) para los siguientes.
5. Para **Agregar miembro**, `memberEmail` tiene que ser de otra cuenta ya registrada.

Si usás el Collection Runner, dejá los **DELETE** para el final (primero mensajes, después canal, miembro y espacio). Si borrás el espacio antes, los requests que siguen no tienen sobre qué trabajar.

## Deploy (Vercel)

1. Importé el repo en Vercel con **Root Directory = `backend`** y el preset **Express**. El `vercel.json` ya está listo.
2. Cargué las variables de entorno de la tabla, con `NODE_ENV=production`, `FRONTEND_URL=https://chax-cxcw.vercel.app` y `CORS_ORIGINS=https://chax-cxcw.vercel.app`.
3. En MongoDB Atlas habilité el acceso desde cualquier IP (`0.0.0.0/0`), porque Vercel no tiene IPs fijas.
4. Lo probé con `GET https://chax-api.vercel.app/api/health`.

Ojo: después de cambiar variables de entorno en Vercel hay que hacer **Redeploy** para que se apliquen.

## Autor

**franciscocalvo.dev** · [@FranCalvoDev](https://github.com/FranCalvoDev)

Licencia [MIT](../LICENSE) © 2026 franciscocalvo.dev.
