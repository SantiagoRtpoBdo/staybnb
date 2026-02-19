# StayBnB

Plataforma de reservas de alojamientos inspirada en Airbnb. Proyecto personal fullstack.

## Tech Stack

- **Next.js 16** — App Router, React 19, Turbopack
- **TypeScript**
- **Prisma 7** — ORM (PostgreSQL / Supabase)
- **NextAuth.js v5** — Auth (Credentials, Google, GitHub)
- **Tailwind CSS + shadcn/ui** — UI
- **Mapbox GL** — Mapas interactivos
- **Uploadthing** — Subida de imágenes
- **Stripe** — Pagos (opcional)

## Instalación

```bash
git clone <repo-url>
cd staybnb
npm install
```

Copia el archivo de ejemplo y completa las variables:

```bash
cp .env.example .env
```

Push del schema a la base de datos y genera el cliente:

```bash
npx prisma db push
npx prisma generate
```

## Seed (datos de prueba)

Carga 16 propiedades, 6 usuarios, 49 reseñas, favoritos y una reservación de ejemplo:

```bash
npm run seed
```

### Cuenta demo

Después de ejecutar el seed puedes iniciar sesión con:

| Email              | Contraseña |
| ------------------ | ---------- |
| `demo@staybnb.com` | `demo1234` |

## Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)
