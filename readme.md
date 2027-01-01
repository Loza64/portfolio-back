# Node-TS: Backend con Clean Architecture (Hexagonal + Use Cases)

[![CI](https://github.com/Loza64/portfolio-back/actions/workflows/ci.yml/badge.svg)](https://github.com/Loza64/portfolio-back/actions/workflows/ci.yml)
[![Docker Hub](https://img.shields.io/docker/v/loza64/portfolio-back?label=docker%20hub&sort=semver)](https://hub.docker.com/r/loza64/portfolio-back)

Backend Node.js + TypeScript + Express organizado con **Clean Architecture / Arquitectura
Hexagonal (Ports & Adapters)**, el mismo patrón que usan equipos backend senior en
Mercado Libre, Nubank, Rappi, etc. para desacoplar la lógica de negocio del framework.

## Idea central: 3 capas por módulo

```
src/modules/<modulo>/
├── domain/           # Entidades + interfaces (puertos). No importa nada de express ni de la db.
├── application/       # Orquesta el dominio. No sabe de HTTP.
│   ├── dto/           # Datos de entrada y su validación
│   ├── use-cases/     # Una acción de negocio por archivo
│   ├── services/      # Lógica que usan varios módulos (solo en uploads)
│   └── helpers/       # Funciones de apoyo de los casos de uso
└── infrastructure/    # Adaptadores concretos: controllers HTTP, rutas y persistencia.
    ├── http/
    └── persistence/
```

**Regla de dependencia**: `infrastructure` depende de `application`, que depende de `domain`.
Nunca al revés. El dominio no sabe que existe Express ni Mongoose.

`pnpm run lint` comprueba estas reglas y falla si se rompen:

- `domain` solo importa otros archivos de `domain`, sin librerías.
- `application` no importa `infrastructure`, configuración ni librerías de HTTP o base de datos.
- `shared` no importa ningún módulo.
- No se permiten conversiones de tipo con `as` (sí `as const`), salvo en las pruebas.

## Por qué esto y no carpetas por tipo de archivo

La versión anterior organizaba las rutas por verbo HTTP (`get.route.ts`, `post.route.ts`...),
lo cual mezcla infraestructura con features y no escala: para entender "todo lo relacionado a
usuarios" tenías que saltar entre 5 carpetas distintas.

Ahora cada **módulo es autocontenido** (`modules/projects`, `modules/uploads`,
`modules/messages`) y las rutas HTTP quedan organizadas por **recurso**, como en cualquier
REST API seria:

```http
GET    /api/health/hello
GET    /api/projects
PATCH  /api/projects/:id
POST   /api/uploads
```

## Use Cases: el corazón de la arquitectura

Cada acción de negocio es una clase con un solo método público `execute()`, con nombre de
negocio (`CreateProjectUseCase`, `CreateMessageUseCase`). No reciben `req`/`res`, reciben datos ya
parseados, y no dependen de implementaciones concretas — dependen de **interfaces (puertos)**,
por ejemplo `ProjectRepository` o `MailSender`.

Esto significa que puedes testear TODA la lógica de negocio sin levantar Express ni una base de
datos real (ver `create-message.use-case.spec.ts`, que solo mockea los puertos).

## Ports & Adapters (Inversión de Dependencias)

- **Puerto** = interfaz definida en `domain/` (ej. `MessageRepository`, `MailSender`).
- **Adaptador** = implementación concreta en `infrastructure/` (ej. `MongoMessageRepository`,
  `BrevoMailSender`).

Para cambiar de proveedor de correo, por ejemplo, se crea otra clase que implemente `MailSender` y se cambia
`composition-root.ts`. Ni el use case ni el controller se enteran.

## Composition Root

`src/composition-root.ts` es el único archivo que conoce las implementaciones concretas. Las registra
en un contenedor de [Awilix](https://github.com/jeffijoe/awilix) como instancias únicas (`SINGLETON`), y
`src/app.ts` monta con él las rutas de cada módulo bajo `/api`.

El contenedor usa el modo `CLASSIC`: inyecta cada dependencia por el **nombre del parámetro** del
constructor. Para agregar una clase:

1. Añade su nombre y tipo a `Cradle`.
2. Regístrala con `singleton` (o `asValue` si es un valor).
3. Usa ese mismo nombre en el constructor que la necesita.

`composition-root.spec.ts` resuelve todo lo registrado, así que un nombre mal escrito falla en las
pruebas. Por esa inyección por nombre, el código compilado no debe minificarse.

## Base de datos

MongoDB, con esquemas de Mongoose. Son 8 colecciones: los textos en dos idiomas y los enlaces van dentro de cada
documento, y las imágenes, experiencias, categorías y tecnologías se guardan como referencias (`ObjectId`).

![Colecciones de MongoDB y sus referencias](docs/base-de-datos.png)

## Imágenes (módulo `uploads`)

Las imágenes se suben una vez y las entidades las referencian por `id`. Los archivos viven en
Cloudinary y sus datos en la colección `uploads`.

| Ruta | Qué hace |
| --- | --- |
| `POST /api/uploads` | Sube una imagen (`file`, y `tags` opcional) |
| `POST /api/uploads/many` | Sube hasta 10 (`files`); si una falla, no queda ninguna |
| `GET /api/uploads?page=1&pageSize=30` | Lista paginada |
| `GET /api/uploads/:id` | Detalle |
| `DELETE /api/uploads/:id` | Elimina; responde `409` si está en uso |

- **Solo imágenes**: JPG, PNG, WebP, GIF, AVIF y SVG, de hasta 10 MB. Se comprueba el contenido
  real, no solo el tipo declarado.
- **Blurhash obligatorio**: se calcula al subir; si no se puede calcular, la imagen se rechaza.
- `blurhash` y `placeholderUrl` sirven para mostrar una versión borrosa mientras carga la imagen.
  Usa `secureUrl` (https) para mostrarla.
- Una imagen que ninguna entidad usa se elimina sola, también de Cloudinary, pasados 30 minutos.
  Los usos se detectan por los campos con `ref: 'Upload'` de los esquemas de Mongoose.

```bash
# 1. Subir la imagen
curl -X POST http://localhost:8000/api/uploads -H "X-API-Key: $ADMIN_API_KEY" -F "file=@captura.png"

# 2. Crear el proyecto con el id que devolvió
curl -X POST http://localhost:8000/api/projects -H "X-API-Key: $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"title":"Mi proyecto","description":{"es":"Qué hace","en":"What it does"},"links":{"app":"https://..."},"from":"2026-01-01","to":null,"image":{"id":"..."}}'
```

## Paginación

Todos los listados (`about`, `projects`, `services`, `categories`, `skills/*` y `uploads`) usan `mongoose-paginate-v2` y
responden con el mismo formato que espera el SDK del front:

```http
GET /api/projects?page=1&pageSize=30
```

```json
{
  "data": [],
  "pagination": { "total": 6, "page": 1, "pageSize": 30, "nextCursor": "", "pageCount": 1 }
}
```

`pageSize` es 30 por defecto y 200 como máximo. `nextCursor` es el id del último registro de la
página, o vacío si no hay más; se envía para traer la siguiente, y entonces `page` se ignora:

```http
GET /api/projects?pageSize=30&nextCursor=665f1c2ab7e4d3a1c0f9e812
```

Cada listado conserva su orden. Si agregas uno con otro `sort`, debe terminar en `_id` para que el cursor sea exacto.

## Idiomas

Los textos traducibles se guardan y se devuelven con los dos idiomas, `{ "es": "...", "en": "..." }`,
y el front muestra el elegido. Aplica a `title` y `description` de `about`, `description` de
`projects` y `name` de `skills/professional`, `services` y `categories`. Al crear o editar hay que enviar ambos.

### Experiencia (`about`)

```json
{
  "title": { "es": "Desarrollador Web", "en": "Web Developer" },
  "description": { "es": "Qué hice...", "en": "What I did..." },
  "icon": "briefcase-business",
  "from": "2025-05-01",
  "to": null
}
```

- `icon`: nombre de un icono de [Lucide](https://lucide.dev/icons). Si se omite, `briefcase-business`.
- `from`: fecha de inicio. El listado se ordena por ella, de la más reciente a la más antigua.
- `to`: si se omite o va vacío, la experiencia es la **actual**. Para volver a dejarla así, envía `null`.

`projects` usa `from` y `to` con las mismas reglas.

Cada proyecto puede conectarse a **una** experiencia, y una experiencia puede tener varios proyectos. Al crear o
editar el proyecto se envía `"experience": { "id": "..." }`, o `null` para quitarla.

Con `"technologies": [{ "id": "..." }]` se indican sus habilidades técnicas, en el orden en que se muestran. Al editar, la
lista enviada reemplaza a la anterior; `[]` la deja vacía.

### Servicios (`services`)

```json
{
  "name": { "es": "Desarrollo web", "en": "Web development" },
  "description": { "es": "Sitios y sistemas web rápidos...", "en": "Fast websites and web apps..." },
  "icon": "laptop-minimal"
}
```

`description` es una frase de 10 a 160 caracteres. Los servicios creados antes de tenerla devuelven `null`.

El front los muestra por orden de creación: los nuevos salen al final.

### Categorías y habilidades técnicas

```json
{ "name": { "es": "Base de datos", "en": "Databases" }, "icon": "database", "order": 3 }
{ "name": "PostgreSQL", "image": { "id": "..." }, "category": { "id": "..." } }
```

Cada habilidad pertenece a una categoría, y el front las muestra según `order`. Una categoría con habilidades no se
puede eliminar. `GET /api/skills/technical?category={id}` devuelve solo las de esa categoría; sin `category`, todas.

`image` es el logotipo, subido antes con `POST /api/uploads`; `percentage` es opcional.

## Correos de contacto

Al recibir un mensaje se envían dos correos con [Brevo](https://www.brevo.com): el aviso a `MAIL_TO`, y una confirmación a
quien escribió, en el idioma de `language` (`es` o `en`). Salen después de responder, y si fallan el mensaje queda
guardado. Las plantillas están en `src/modules/messages/infrastructure/mail/templates/`.

## Errores

Todos responden `{ status, message }`, y `message` varía según el caso:

```json
{ "status": 404, "message": "Proyecto no encontrado" }
{ "status": 400, "message": ["Tipo de archivo no permitido: a.pdf...", "Tipo de archivo no permitido: b.pdf..."] }
{ "status": 400, "message": { "title.en": "Es obligatorio.", "phone": ["phone es invalido.", "Debe tener al menos 4 caracteres."] } }
```

En desarrollo, los errores inesperados (500) incluyen además `detail`.

## Documentación de la API

La API está documentada con [Scalar](https://scalar.com) solo en desarrollo; con
`NODE_ENV=production` estas rutas responden `404`:

| Ruta | Qué es |
| --- | --- |
| `/api/docs` | Página interactiva, con ejemplos y botón para probar cada endpoint |
| `/api/docs/openapi.json` | Documento OpenAPI 3.1, para importar en Postman o generar clientes |

El contenido está en `src/interfaces/http/docs/`.
`docs.spec.ts` falla si una ruta queda sin documentar o si un ejemplo no pasa la validación.

## Administración

Leer el contenido y enviar mensajes es público. Todo lo demás (`POST`, `PATCH` y `DELETE` de
`about`, `projects`, `services`, `categories`, `skills/technical` y `skills/professional`, y todo `uploads`) exige la cabecera
`X-API-Key` con el valor de `ADMIN_API_KEY`.

## Comandos

- **pnpm run dev** : ejecución en modo desarrollo
- **pnpm run build** : compilar para producción
- **pnpm start** : ejecución en producción
- **pnpm test** : correr los tests con Jest
- **pnpm run test:watch** : tests en modo watch
- **pnpm run lint** : ESLint sobre `src/`

## librerías instaladas

- **express**: framework HTTP
- **awilix**: contenedor de inyección de dependencias
- **sharp** + **blurhash**: validación de imágenes y cálculo del blurhash
- **cloudinary**: almacenamiento de imágenes
- **opossum**: circuit breaker y timeout para Cloudinary
- **croner**: limpieza programada de imágenes sin uso
- **express-rate-limit**: límite de subidas y mensajes
- **mongoose-paginate-v2**: paginación de los listados
- **multer**: manejo de `multipart/form-data`
- **cors** / **helmet** / **morgan**: seguridad y logging HTTP
- **dotenv**: variables de entorno (`src/shared/config/env.ts`)
- **debug**: logging modular (`src/shared/logger/logger.ts`)
- **class-validator** / **class-transformer**: DTOs de entrada (en `application/dto/`)
- **jest** + **supertest** + **ts-jest**: tests unitarios y de integración

### crear un archivo .env

```bash
cp .env.example .env
```

```.env
PORT=8000
ORIGIN=http://localhost:12312
NODE_ENV=development
```

### Cómo agregar un módulo nuevo (ej. "product")

1. `domain/product.entity.ts` + `domain/product.repository.ts` (interfaz)
2. `application/dto/create-product.dto.ts` + `application/use-cases/create-product.use-case.ts`
3. `infrastructure/persistence/mongo-product.repository.ts`
4. `infrastructure/http/product.controller.ts` + `product.routes.ts`
5. Registrar en `composition-root.ts` y en `interfaces/http/routes.ts`

### tests

`*.spec.ts` vive junto al archivo que prueba. Hay tres niveles de ejemplo:

- **Unitario de use case** (`create-message.use-case.spec.ts`): mockea los puertos,
  cero HTTP, cero Express.
- **Unitario de adaptador** (`brevo-mail.sender.spec.ts`): prueba lo que se envía al servicio externo.
- **Integración** (`app.spec.ts`): levanta la app real con `supertest` y golpea las rutas.

```bash
pnpm test
```

### lint

ESLint + `typescript-eslint`, flat config (`eslint.config.mjs`).

```bash
pnpm run lint
```

### formato de errores

```json
{
  "status": 401,
  "message": "Error message"
}
```

Lanza `AppError` (`src/shared/domain/app-error.ts`) desde cualquier use case, diciendo qué pasó y no el código HTTP:

```ts
throw new AppError('notFound', 'Proyecto no encontrado');
```

El `errorHandler` compartido lo traduce: `invalid` 400, `unauthorized` 401, `notFound` 404, `conflict` 409 y
`unavailable` 503.