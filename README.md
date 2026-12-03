# Chax

Chax es una app web para que un equipo ordene sus conversaciones. Cada equipo tiene su **espacio de trabajo**, y adentro hay **canales** por tema (`#general`, `#diseño`, `#soporte`…) donde se escriben **mensajes**. Cada persona tiene un rol: owner, admin o miembro.

La hice como trabajo integrador final: frontend en React, backend en Express y MongoDB.

**Probala acá:** [chax-cxcw.vercel.app](https://chax-cxcw.vercel.app)

| Parte | Qué usa | Deploy | Documentación |
| --- | --- | --- | --- |
| Backend (API) | Node.js, Express 5, MongoDB, JWT, bcrypt, Nodemailer | [chax-api.vercel.app](https://chax-api.vercel.app/api/health) | [backend/README.md](backend/README.md) |
| Frontend (web) | React 19, Vite, React Router | [chax-cxcw.vercel.app](https://chax-cxcw.vercel.app) | [frontend/README.md](frontend/README.md) |

- Endpoints: [backend/README.md#endpoints](backend/README.md#endpoints)
- Colección de Postman: [backend/docs/chax-api.postman_collection.json](backend/docs/chax-api.postman_collection.json)

## Qué se puede hacer

- Crear una cuenta, confirmar el email con el link que llega por correo, iniciar sesión y recuperar la contraseña.
- Crear, ver, editar y borrar **espacios de trabajo** (la entidad principal).
- Crear, ver, editar y borrar **canales** dentro de cada espacio (la entidad relacionada).
- Escribir mensajes, editar los propios y borrar mensajes (los owner y admin pueden moderar).
- Sumar personas por email, cambiarles el rol, quitarlas o salir de un espacio.
- Usarla desde el celular o la compu (de 320px a 2000px), en modo claro u oscuro.

## Cómo la levanto en mi compu

Necesitás Node.js 20 o superior. No hace falta instalar MongoDB: `npm run dev:memory` levanta la API con una base temporal.

```bash
# Terminal 1: API
cd backend
npm install
cp .env.example .env
npm run dev:memory        # o npm run dev si tenés MongoDB o Atlas configurado

# Terminal 2: web
cd frontend
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

Sin Gmail configurado, los mails no se envían: el link de verificación aparece en la consola de la API para copiarlo y seguir.

## Tests

```bash
cd backend && npm test     # 25 tests de la API contra una base en memoria
cd frontend && npm test    # 55 tests de componentes, hooks, rutas y utilidades
```

## Estructura del repo

```
chax/
├── backend/    API REST en capas: routes → controllers → services → repositories
└── frontend/   Aplicación en React
```

## Autor

**franciscocalvo.dev** · [@FranCalvoDev](https://github.com/FranCalvoDev)

Licencia [MIT](LICENSE) © 2026 franciscocalvo.dev.
