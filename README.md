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

The app stores runtime data in PostgreSQL/Neon. `NEON_DATABASE_URL` is required; local JSON storage is disabled for the application.

Create a `.env.local` file and add:

```text
NEON_DATABASE_URL="postgresql://..."
```

Then create or update the database tables:

```bash
node scripts/setup-db.js
```
