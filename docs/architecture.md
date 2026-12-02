# System Architecture

This document outlines the technical architecture, data flow, and database design for the recipe management application. The system is built with **SvelteKit**, **SQLite**, and **DrizzleORM**, designed around a dual-mode access model (authenticated admin persistence vs. stateless public demo mode).

---

## 1. High-Level System Overview

The application uses SvelteKit's full-stack architecture to co-locate frontend UI components with server-side remote functions and database operations.

```mermaid
flowchart TD
    Client["Client Browser (SvelteKit UI + Quill Editor)"]

    subgraph Server ["SvelteKit Server Layer"]
        AuthGuard["Auth Middleware"]
        Validation["Schema Validation (Valibot)"]
        RemoteFns["SvelteKit Server Actions"]
        MediaProc["Image Processing (Sharp)"]
        Parser["Doc/URL Importer (Mammoth.js) [Planned]"]
    end

    subgraph Storage ["Persistence Layer"]
        DB[("SQLite Database\n(DrizzleORM)")]
        FileStore["Local / Static File Storage"]
    end

    Client <-->|"RPC / Form Actions"| AuthGuard
    AuthGuard -->|"Validates Payload"| Validation
    Validation --> RemoteFns
    RemoteFns -->|"Admin Role: Read/Write"| DB
    RemoteFns -->|"Guest Role: Read-Only Response"| Client
    RemoteFns --> MediaProc
    MediaProc --> FileStore
    Parser -.->|"Extracts Structured Data"| Validation
```

---

## 2. Database Schema & Entity-Relationship Diagram

The database uses **SQLite** managed via **DrizzleORM** with UUID primary keys (`crypto.randomUUID()`). Foreign keys enforce cascading deletes (`onDelete: 'cascade'`) so removing a recipe cleanly purges its steps, step images, ingredient mappings, and category associations.

```mermaid
erDiagram
    USERS ||--o{ RECIPES : "authors"
    RECIPES ||--o{ RECIPE_INGREDIENTS : "contains"
    INGREDIENTS ||--o{ RECIPE_INGREDIENTS : "referenced in"
    RECIPES ||--o{ RECIPE_CATEGORIES : "tagged with"
    CATEGORIES ||--o{ RECIPE_CATEGORIES : "categorizes"
    RECIPES ||--o{ STEPS : "has"
    STEPS ||--o{ STEP_IMAGES : "illustrated by"

    USERS {
        text id PK
        text username
        text role "guest | user | admin"
    }

    RECIPES {
        text id PK
        text title
        text description
        integer created_at "timestamp"
        integer updated_at "timestamp"
        integer cook_time
        integer prep_time
        integer servings
        text image_url
        text notes
        text user_id FK
    }

    INGREDIENTS {
        text id PK
        text name UK
    }

    RECIPE_INGREDIENTS {
        text id PK
        text recipe_id FK
        text ingredient_id FK
        text section_name
        integer sort_order
        integer amount
        text unit
    }

    CATEGORIES {
        text id PK
        text name UK
        integer created_at "timestamp"
    }

    RECIPE_CATEGORIES {
        text id PK
        text recipe_id FK
        text category_id FK
    }

    STEPS {
        text id PK
        text section_name
        integer stepNr
        integer sort_order
        text description
        text recipe_id FK
    }

    STEP_IMAGES {
        text id PK
        text image_url
        text step_id FK
    }
```

### Key Schema Design Decisions

- **Normalized Ingredients (`ingredients` + `recipe_ingredients`):** Ingredients are stored uniquely by `name` in `ingredients` to prevent duplication and enable future ingredient-based search/filtering, while `recipe_ingredients` holds recipe-specific quantities (`amount`, `unit`), grouping (`section_name`), and ordering (`sort_order`).
- **Sectioned Steps & Ordering (`steps` + `step_images`):** Both `steps` and `recipe_ingredients` support `section_name` and `sort_order` to accommodate complex recipes (e.g., separate sections for _"Dough"_ and _"Filling"_). Each step supports multiple images via a one-to-many relationship with `step_images`.
- **Many-to-Many Categories:** Recipes and categories are linked through the `recipe_categories` junction table, allowing flexible multi-tag filtering.

---

## 3. Core Architectural Flows

### A. Dual-Mode Access Control (Admin vs. Public Demo)

1. **Authentication Check:** Incoming requests resolve user session state (`admin` vs. `guest`). (Planned)
2. **Read Operations:** Both `admin` and `guest` users can query recipes, categories, and steps from SQLite.
3. **Write Operations (Create / Update / Delete):** (Planned)
   - **Admin (`role === 'admin'`):** Payloads are validated with **Valibot**, images are processed via **Sharp**, and mutations are committed to SQLite via Drizzle transactions.
   - **Public Visitor (`role === 'guest'`):** Mutations are intercepted at the server boundary. The server validates the input so visitors experience realistic UI feedback, but skips database persistence and file writes, returning a simulated response to keep production data clean.

### B. Media Pipeline (`Sharp`)

1. When cover photos (`recipes.image_url`) or step photos (`step_images.image_url`) are uploaded, the server intercepts the binary file.
2. **Sharp** resizes, compresses, and converts the image to a web-optimized format before writing to storage.
3. Only the resulting relative asset path (`imageUrl`) is stored in SQLite.

### C. Rich Text & Recipe Parsing (`Quill` & `Mammoth.js`)

- **Editor:** Step descriptions and recipe notes use **Quill** for structured formatting, sanitized and validated before storage.
- **Document/URL Importer _(In Progress)_:** `.docx` files will be converted to raw HTML via **Mammoth.js**, parsed into structured recipe fields (title, ingredients, steps), and passed through the same **Valibot** validation pipeline used by manual form submissions.
