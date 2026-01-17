# Tiny Inventory

A full-stack inventory management system built with Node.js, Express, React, and TailwindCSS.

## Quick Start

Run the entire application with a single command:

```bash
docker compose up --build
```

Then access the application:
- **Frontend**: [http://localhost:8080](http://localhost:8080)
- **Backend API**: [http://localhost:3000](http://localhost:3000)

The application starts with seeded data, so you can interact with it immediately.

## API Sketch

- `GET /stores` - List all stores.
- `GET /stores/:id` - Get details of a specific store.
- `GET /products` - List products with filtering (`storeId`, `category`, `minPrice`, `maxPrice`) and pagination (`page`, `limit`).
- `GET /products/:id` - Get details of a specific product.
- `POST /products` - Create a new product.
- `GET /stats/store-value` - **Non-trivial operation**: Aggregates total inventory value per store.

## Decisions & Trade-offs

### 1. In-Memory Persistence (Singleton Pattern)
- **Decision**: Used an `InMemoryDB` class instead of a real database (Postgres/SQLite).
- **Reasoning**: The requirements allowed any persistence. In-memory is the simplest to set up for reviewers (no volume mounting issues, instant startup) and sufficient for the "Tiny" scope.
- **Trade-off**: Data is lost on restart. Concurrency issues are less critical in Node's single thread but would need locking if we moved to a real DB or clustered environment.

### 2. Frontend Architecture
- **Decision**: Used Vite + React + TailwindCSS.
- **Reasoning**: Vite provides a fast dev experience. Tailwind allows rapid styling without context switching to CSS files, keeping components self-contained.
- **Trade-off**: Tailwind classes can clutter markup, but the speed of iteration outweighs this for a small project.

### 3. API Design
- **Decision**: RESTful API with explicit filtering and pagination.
- **Reasoning**: Standard, predictable, and cacheable. GraphQL was considered but deemed overkill for this schema size.

### 4. Docker Strategy
- **Decision**: Multi-stage build for frontend to serve static files via Nginx.
- **Reasoning**: Simulates a production environment better than running `vite preview` or `npm run dev`.
- **Trade-off**: Build time is slightly longer (compiling assets), but the result is a production-ready image.

## Testing Approach

- **Backend**: The clean separation of `InMemoryDB` from the business logic allows for easy unit testing. The `InMemoryDB` logic includes basic validation which acts as a safeguard.
- **Verification**: The system uses seed data to allow instant manual verification of features like filtering and aggregation.

## Next Steps (If I had more time)

- **Persistent Database**: Replace `InMemoryDB` with SQLite or PostgreSQL using Prisma ORM.
- **Input Validation**: Add `zod` or `joi` for robust request validation on the backend.
- **Unit & Integration Tests**: Add Jest/Vitest test suites for both backend logic and frontend components.
