# Chax Web

Cliente web de **Chax**, hecho con React 19 + Vite + React Router. Consume la [API de Chax](../backend/README.md).

- **Deploy:** [https://chax-cxcw.vercel.app](https://chax-cxcw.vercel.app)
- **API:** [https://chax-api.vercel.app](https://chax-api.vercel.app) ([documentación de endpoints](../backend/README.md#endpoints))

## Funcionalidades

- **Cuenta:** registro, verificación por email, reenvío de verificación, login, recuperación de contraseña y edición del perfil.
- **Espacios de trabajo** (entidad principal): listado, detalle, crear, editar y eliminar.
- **Canales** (entidad relacionada): listado en la barra lateral, crear, editar y eliminar.
- **Mensajes:** enviar, editar los propios, eliminar (o moderar, si sos owner o admin), con actualización automática cada 4 segundos.
- **Miembros:** sumar personas por email, cambiar roles, quitar miembros o salir del espacio.
- Las rutas privadas están protegidas: la sesión se valida contra la API y se cierra sola cuando vence el JWT o la API responde 401.
- Diseño responsive de 320px a 2000px: en pantallas chicas, la barra lateral se abre como un panel deslizable.
- Accesibilidad: formularios con labels y errores asociados a cada campo, modales que se cierran con Escape y manejan el foco, y textos alternativos para lectores de pantalla.

## Estructura

```
src/
├── api/          Cliente HTTP (fetch + token + errores) y funciones por recurso
├── context/      AuthContext: sesión, login/logout y expiración del token
├── routes/       ProtectedRoute y GuestRoute
├── hooks/        useAsync (cargar datos), useAction (enviar acciones), useFormFields
├── components/   UI reutilizable: Button, Field, Alert, Modal, Avatar, Icon, layouts
├── pages/        Pantallas (auth, inicio, workspace, ajustes, perfil, 404)
├── styles/       Tokens de diseño y estilos de cada layout
└── utils/        Formato de fechas, iniciales, colores
```

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `/login`, `/register` | Inicio de sesión y registro |
| `/verify-email?token=` | Confirmación de email (link del mail) |
| `/resend-verification`, `/forgot-password` | Reenviar verificación y recuperar contraseña |
| `/reset-password?token=` | Nueva contraseña (link del mail) |
| `/` 🔒 | Mis espacios de trabajo |
| `/workspaces/new` 🔒 | Crear espacio |
| `/workspaces/:id` 🔒 | Espacio de trabajo (redirige a `#general`) |
| `/workspaces/:id/channels/:channelId` 🔒 | Canal con sus mensajes |
| `/workspaces/:id/settings` 🔒 | Detalles, miembros y zona de peligro |
| `/workspaces/:id/edit` 🔒 | Editar espacio |
| `/profile` 🔒 | Mi perfil |

## Instalación local

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:3000
npm run dev               # http://localhost:5173
```

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | URL del backend, sin `/api` y sin barra al final |

## Deploy en Vercel

1. Importar el repositorio con **Root Directory = `frontend`** (framework: Vite).
2. Variable de entorno: `VITE_API_URL=https://chax-api.vercel.app`.
3. `vercel.json` redirige todas las rutas a `index.html`, así que recargar una ruta interna no da 404.
4. En el backend, poner la URL del frontend (`https://chax-cxcw.vercel.app`) en `FRONTEND_URL` y `CORS_ORIGINS`, y hacer un Redeploy.

## Autoría y licencia

Desarrollado por **franciscocalvo.dev** ([@FranCalvoDev](https://github.com/FranCalvoDev)) como trabajo integrador final.
Licencia [MIT](../LICENSE) © 2026 franciscocalvo.dev.
