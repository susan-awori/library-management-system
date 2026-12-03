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

3. Apply the database migrations:
   ```bash
   npx prisma migrate dev
   ```
   For an existing database created from the original schema, baseline it once with `npx prisma migrate resolve --applied 0_init` before applying later migrations. Only do this when its tables match the original schema.

4. Run the seed script to insert the initial genres, books, and library spaces:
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
The catalog includes a browser-persisted reading list, API-backed login/registration and borrow requests, and a protected space-booking page.

## API

- `POST /auth/register` and `POST /auth/login` issue bearer JWTs.
- `GET /users/profile` returns the authenticated account.
- `/genres` supports `GET`, `POST`, `GET /:id`, `PATCH /:id`, and `DELETE /:id`.
- `/books` supports `GET`, `POST`, `GET /:id`, `PATCH /:id`, and `DELETE /:id`.
- `GET /books` accepts `genreId`, `search` (matches title or author), `page` (default `1`), and `limit` (default `10`, maximum `100`).
- Authenticated patrons can submit a reading list with `POST /borrow-requests` using `{ "bookIds": [1, 2] }`. Each book creates a separate pending request. Librarians can list requests with `GET /borrow-requests` and update their status with `PATCH /borrow-requests/:id`.
- Marking a request `BORROWED` starts a 14-day loan. Returning it late charges one currency unit per started overdue day; this rate is configured in `BorrowRequestsService`.
- Authenticated patrons can list spaces with `GET /bookings/spaces` and create bookings with `POST /bookings`. Overlapping bookings for the same space are rejected. Librarians can view bookings with `GET /bookings`.
- Book creation, updates, and deletion require a `LIBRARIAN` bearer token. Registration always creates `PATRON` accounts; assign librarian roles through a trusted administrative process.

Import [docs/postman_collection.json](docs/postman_collection.json) into Postman for example requests.

## Useful commands

```bash
npm run build
npm test
npx prisma validate
npx prisma migrate status
npx prisma studio
npx prisma generate
```

## Notes

The project uses a SQLite database configured in `.env` via `DATABASE_URL="file:../../dev.db"`; the path is relative to `api/prisma/schema.prisma`.