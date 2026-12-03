# Library Management System

A simple Prisma-based project for managing a small library catalog. It includes users, genres, books, and review records, with a SQLite database for local development.

## Project purpose

This project models a library where:

- users can be patrons or librarians
- books belong to a single genre
- genres can be reused across many books
- users can leave reviews on books

## Tech stack

- Node.js
- TypeScript
- Prisma ORM
- SQLite

## Prisma schema overview

The database design keeps book and genre data normalized:

- `Genre` stores the shared genre information once
- `Book` stores a `genreId` foreign key instead of duplicating the genre name
- `Review` links a user to a book and stores a rating/comment
- `User` stores account data and role information

## Why the schema uses a foreign key for genre

Using `genreId` instead of embedding genre data in each book is better because:

- **No duplication:** the genre name is stored once instead of repeated across many books
- **Easier maintenance:** changing a genre name updates one record only
- **Data integrity:** the database guarantees that a book’s genre must exist
- **Better querying:** it is easy to fetch all books in a genre or count books per category

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set a long, random `JWT_SECRET`.

3. Create and sync the database:
   ```bash
   npx prisma db push
   ```

4. Run the seed script to insert initial genre and book data:
   ```bash
   npm run seed
   ```

5. Start the API:
   ```bash
   npm run start:dev
   ```

The API listens on port `3000` by default; set `PORT` to override it.

## Catalog client

The patron-facing React catalog is in `client/`. With the API running, start the client with:

```bash
npm install --prefix client
npm run dev --prefix client
```

The Vite client reads `VITE_API_URL` from `client/.env` (default: `http://localhost:3000`).
The catalog includes a browser-persisted reading list and API-backed login/registration.
The protected space-booking page is currently UI-only because the API has no booking endpoint.

## API

- `POST /auth/register` and `POST /auth/login` issue bearer JWTs.
- `GET /users/profile` returns the authenticated account.
- `/genres` supports `GET`, `POST`, `GET /:id`, `PATCH /:id`, and `DELETE /:id`.
- `/books` supports `GET`, `POST`, `GET /:id`, `PATCH /:id`, and `DELETE /:id`.
- `GET /books` accepts `genreId`, `search` (matches title or author), `page` (default `1`), and `limit` (default `10`, maximum `100`).
- Book creation, updates, and deletion require a `LIBRARIAN` bearer token. Registration always creates `PATRON` accounts; assign librarian roles through a trusted administrative process.

Import [docs/postman_collection.json](docs/postman_collection.json) into Postman for example requests.

## Useful commands

```bash
npm run build
npx prisma validate
npx prisma studio
npx prisma generate
```

## Notes

The project uses a SQLite database configured in `.env` via `DATABASE_URL="file:./dev.db"`.