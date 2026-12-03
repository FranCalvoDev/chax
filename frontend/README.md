# Chax Web

Este es el frontend de **Chax**, hecho con React 19, Vite y React Router. Toda la información sale de la [API de Chax](../backend/README.md).

- **Web desplegada:** [chax-cxcw.vercel.app](https://chax-cxcw.vercel.app)
- **API:** [chax-api.vercel.app](https://chax-api.vercel.app) ([endpoints](../backend/README.md#endpoints))

## Qué tiene

- **Portada** (`/`, para quien no inició sesión): presenta Chax con una conversación de ejemplo que se escribe sola, explica cómo funciona en tres pasos y lleva a crear la cuenta. Respeta el modo oscuro y la opción de reducir movimiento, y se descarga aparte para no pesar en la app.
- **Cuenta:** registro, confirmación del email, reenvío del mail, login, recuperación de contraseña y edición del perfil.
- **Espacios de trabajo** (entidad principal): listado, detalle, crear, editar y borrar.
- **Canales** (entidad relacionada): listado en la barra lateral, crear, editar y borrar.
- **Mensajes:**
  - mandar, editar los propios y borrar (owner y admin pueden moderar los de otros);
  - los links se pueden clickear;
  - los mensajes nuevos llegan solos.
- **Miembros:** sumar gente por email, cambiar roles, quitar miembros o salir del espacio.
- **Sesión:** las pantallas privadas piden estar logueado, y la sesión se cierra sola cuando vence el token.

### Detalles que cuidé

- **Responsive de 320px a 2000px.** En el celular, la lista de canales se abre como un panel lateral.
- **Modo claro y oscuro.** Sigue al sistema, o se elige en el menú de la cuenta.
- **Actualización de mensajes.** Se piden cada 4 segundos, pero sólo con la pestaña a la vista y con conexión. Si la API falla, espera cada vez un poco más antes de reintentar.
- **Avisos.** Si se corta la conexión, aparece un aviso arriba de la caja de texto. Si llegan mensajes con la pestaña en segundo plano, el título muestra cuántos, por ejemplo `(3) #general`.
- **Accesibilidad:**
  - se puede usar sólo con teclado;
  - el foco siempre se ve;
  - los formularios tienen labels y errores por campo;
  - los modales se cierran con Escape;
  - los lectores de pantalla anuncian sólo los mensajes nuevos.
- **Carga liviana.** Cada pantalla se descarga recién cuando hace falta, y si algo falla al dibujar una pantalla aparece un aviso con "Recargar" en vez de una página en blanco.
- **Se puede instalar como app** en el celular o la compu (tiene manifest e íconos).

## Estructura

```
src/
├── api/          Cliente HTTP (fetch + token + errores) y funciones por recurso
├── context/      AuthContext: sesión, login, logout y vencimiento del token
├── routes/       Rutas protegidas (ProtectedRoute) y de invitado (GuestRoute)
├── hooks/        Carga de datos, formularios, polling, tema y título de la pestaña
├── components/   Piezas reutilizables: botones, campos, alertas, modales, logo, menú
├── pages/        Pantallas: auth, inicio, espacio de trabajo, ajustes, perfil y 404
├── styles/       Colores, tipografías y estilos de cada pantalla
└── utils/        Formato de fechas, iniciales, colores de avatar y detección de links
```

## Pantallas

| Ruta | Pantalla | ¿Pide sesión? |
| --- | --- | --- |
| `/login`, `/register` | Iniciar sesión y crear cuenta | No |
| `/verify-email?token=` | Confirmación del email (link del mail) | No |
| `/resend-verification`, `/forgot-password` | Reenviar confirmación y recuperar contraseña | No |
| `/reset-password?token=` | Elegir contraseña nueva (link del mail) | No |
| `/` | Portada si no iniciaste sesión; "Mis espacios de trabajo" si ya la iniciaste | No / Sí |
| `/workspaces/new` | Crear un espacio | Sí |
| `/workspaces/:id` | Espacio de trabajo (abre `#general`) | Sí |
| `/workspaces/:id/channels/:channelId` | Canal con sus mensajes | Sí |
| `/workspaces/:id/settings` | Datos, miembros y opciones para salir o borrar el espacio | Sí |
| `/workspaces/:id/edit` | Editar el espacio | Sí |
| `/profile` | Mi perfil | Sí |

## Cómo correrlo

Necesitás Node.js 20 o superior y la API corriendo (ver el [README del backend](../backend/README.md#cómo-correrla)).

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:3000
npm run dev               # http://localhost:5173
```

| Variable | Para qué |
| --- | --- |
| `VITE_API_URL` | URL de la API, sin `/api` y sin barra al final |

Otros comandos:

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Arma la versión de producción en `dist/` |
| `npm run preview` | Sirve esa versión para probarla |
| `npm test` | Corre los 55 tests |
| `npm run test:watch` | Corre los tests cada vez que guardo un cambio |

### Tests

Uso Vitest y Testing Library. Prueban:
- la caja de mensajes (Enter manda, Shift+Enter hace salto de línea, no manda mensajes vacíos y conserva el texto si falla);
- los mensajes (links, que no se pueda inyectar HTML y quién puede editar o borrar);
- el agrupado de mensajes por día y por autor;
- el polling (pausa, reanudación y espera creciente cuando hay errores);
- la detección de links;
- el formato de fechas;
- el tema;
- el título de la pestaña;
- la pantalla de error;
- la portada (titular, botones, secciones y anclas) y su conversación animada, que se pausa con la pestaña oculta y queda quieta con "reducir movimiento";
- qué se muestra en `/` según el estado de la sesión, y que las rutas privadas siguen mandando al login.

## Deploy (Vercel)

1. Importé el repo en Vercel con **Root Directory = `frontend`** (framework: Vite).
2. Variable de entorno: `VITE_API_URL=https://chax-api.vercel.app`.
3. El `vercel.json` manda todas las rutas a `index.html` (así recargar una ruta interna no da 404). También guarda en caché los archivos de `assets/` y agrega cabeceras de seguridad.
4. En el backend, la URL del frontend (`https://chax-cxcw.vercel.app`) tiene que estar en `FRONTEND_URL` y `CORS_ORIGINS`.

## Autor

**franciscocalvo.dev** · [@FranCalvoDev](https://github.com/FranCalvoDev)

Licencia [MIT](../LICENSE) © 2026 franciscocalvo.dev.
