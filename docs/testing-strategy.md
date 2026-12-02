# Testing & TDD Strategy

This project follows a **Testing Trophy** approach, prioritizing end-to-end integration confidence over isolated UI unit tests. Because the application relies heavily on server-side mutations, SQLite relational queries, and role-based access control, tests are designed to verify real full-stack behavior.

---

## 1. Testing Layers

### A. End-to-End & Full-Stack Integration (`Playwright`) _(In progress)_

Playwright serves as the primary test runner for our Red-Green-Refactor TDD workflow. Every user-facing feature and server mutation is verified against a real SvelteKit server and SQLite instance.

**Critical Paths Covered:**

- **Role-Based Access Control (Admin vs. Guest):**
  - Verifying authenticated (`admin`) users can create, update, and delete recipes, steps, and categories with full SQLite persistence.
  - Verifying public (`guest`) visitors can interact with forms and simulated editors without writing to the database or filesystem.
- **Media Pipeline (`Sharp`):** Uploading recipe cover images and step images, verifying server-side optimization, asset storage, and cascading cleanup on deletion.
- **Relational Integrity:** Ensuring recipe deletion cascades properly across `steps`, `step_images`, `recipe_ingredients`, and `recipe_categories`.
- **Validation Boundaries (`Valibot`):** Verifying malformed payloads are rejected gracefully with clear UI feedback.

### B. Targeted Unit Tests (`Vitest`) _(Planned)_

Isolated unit tests are intentionally reserved for pure, deterministic data transformations where edge cases are high and browser overhead is unnecessary:

- **Recipe Parser (`Mammoth.js` & URL Scraping):** Testing HTML-to-structured-recipe extraction across varied `.docx` formatting styles, missing measurements, and irregular step numbering.
- **Valibot Schema Edge Cases:** Verifying strict input sanitization rules independently of the UI.

---

## 2. Database Isolation & State Management _(Planned)_

To keep tests deterministic and prevent test runs from polluting development or production data:

- **Dedicated Test Database:** Playwright runs against an isolated SQLite database file (`test.db`) configured via environment variables.
- **Clean Slate Per Suite:** Before test execution, Drizzle schema migrations are pushed to `test.db`, and tables are seeded with baseline fixture data (e.g., one `admin` user and sample categories).
- **Filesystem Cleanup:** Uploaded test images generated during `sharp` test runs are written to a temporary test directory and purged after suite completion.

---

## 3. TDD Workflow & CI Enforcement _(Planned)_

1. **Red:** Write a failing Playwright spec describing the expected user behavior or server boundary rule before implementing the SvelteKit route or remote function.
2. **Green:** Implement the minimal Drizzle query, Valibot schema, and SvelteKit UI required to pass the spec.
3. **Refactor:** Clean up SQL queries and component structure while keeping the test suite green.
4. **Automated Gate:** All Playwright suites run automatically via GitHub Actions on every Pull Request before merging to `main`.
