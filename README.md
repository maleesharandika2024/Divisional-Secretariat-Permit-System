# Divisional Secretariat Permit System

A management system for issuing and tracking permits in Divisional Secretariats.

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database

The app can use PostgreSQL/Neon when `NEON_DATABASE_URL` is configured. If no database URL is present, it falls back to local JSON files for development.

Create a `.env.local` file and add:

```text
NEON_DATABASE_URL="postgresql://..."
```

Then run the SQL in `db-schema.sql` against your database.
