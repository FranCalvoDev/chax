# Chax

**Chax** es una aplicación web full-stack para que los equipos organicen sus conversaciones. Cada **espacio de trabajo** tiene **canales** temáticos, **mensajes** y **miembros** con roles (owner, admin y miembro).

| | Tecnología | Deploy |
| --- | --- | --- |
| [Backend](backend/README.md) | Node.js · Express 5 · MongoDB · JWT · bcrypt · Nodemailer | [https://chax-api.vercel.app](https://chax-api.vercel.app) |
| [Frontend](frontend/README.md) | React 19 · Vite · React Router | [https://chax-cxcw.vercel.app](https://chax-cxcw.vercel.app) |

- Documentación de los endpoints: [backend/README.md](backend/README.md#endpoints)
- Colección de Postman: [backend/docs/chax-api.postman_collection.json](backend/docs/chax-api.postman_collection.json)

## Funcionalidades

- Registro con **verificación por email**, login con **JWT con expiración** y recuperación de contraseña.
- **CRUD completo de espacios de trabajo** (entidad principal).
- **CRUD completo de canales** (entidad relacionada: `Channel.workspace → Workspace`, con `populate`).
- Mensajes con edición y moderación, y miembros con permisos por rol.
- Rutas sensibles protegidas por JWT, además de permisos por rol dentro de cada espacio.
- UI responsive de 320px a 2000px.

## Cómo levantarlo en local

```bash
# Terminal 1: API
cd backend
npm install
cp .env.example .env     # completar MONGODB_URI, JWT_SECRET y Gmail
npm run dev              # o: npm run dev:memory (sin instalar MongoDB, con base temporal)

# Terminal 2: Web
cd frontend
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

Para correr los tests del backend: `cd backend && npm test`.

## Estructura del repositorio

```
chax/
├── backend/    API REST (routes → controllers → services → repositories)
└── frontend/   SPA en React
```

## Autoría y licencia

Desarrollado por **franciscocalvo.dev** ([@FranCalvoDev](https://github.com/FranCalvoDev)) como trabajo integrador final.
Licencia [MIT](LICENSE) © 2026 franciscocalvo.dev.
