# Mom's Recipe Vault

A custom, full-stack recipe management application built with SvelteKit. Designed with a dual-mode architecture: an authenticated private workspace for a single admin user (Mom) to manage family recipes, and a public demo mode for visitors.

## Why I Built This

Beyond consolidating mom's recipes from `.docx` files and URLs into one place, this project serves as an engineering sandbox to practice:

- **Test-Driven Development (TDD):** End-to-end and integration testing using Playwright.
- **Advanced SQL & ORM Patterns:** Complex relational queries, full-text search, and schema management with DrizzleORM and SQLite.
- **Modern SvelteKit Architecture:** Leveraging SvelteKit remote functions, server-side image optimization (`sharp`), and schema validation (`valibot`).

## Key Features

- **Role-Based Dual Mode:** Full CRUD persistence for the authenticated owner; an ephemeral, read/sandbox demo mode for public portfolio visitors without polluting the production database.
- **Rich Recipe Editor:** Custom step-by-step instructions with server-side image processing (`sharp`) and rich text formatting (`Quill`).
- **Smart Importer _(In Progress)_:** Automated parsing of legacy `.docx` documents (`mammoth.js`) and external recipe URLs into structured database records.

## Tech Stack

- **Framework:** SvelteKit (TypeScript)
- **Database & ORM:** SQLite, DrizzleORM
- **Validation & Parsing:** Valibot, Mammoth.js, Sharp, Quill
- **Styling:** TailwindCSS
- **Testing & CI:** Playwright, GitHub Actions

## Architecture & SDLC Documentation

This repository follows an Agile workflow tracked via [GitHub Projects](https://github.com/users/Frosselly/projects/4). Detailed engineering specs are located in `/docs`:

- [System Architecture & Database Schema](./docs/architecture.md)
- [ADR 001: Implementing Stateless Public Demo Mode](./docs/adr-001-demo-mode.md)
- [Testing & TDD Strategy](./docs/testing-strategy.md)

## Getting Started

_`pnpm install`, setup `.env` based on `.env.example` , `pnpm dev`_
