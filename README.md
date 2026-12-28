# Cadence

A clean, modern Kanban project-management web application built with Next.js, TypeScript, Tailwind CSS, and dnd-kit.

## Scope

- Single board with five fixed columns that can be renamed inline.
- Cards contain a title, details, and a responsible person.
- Drag-and-drop cards across columns and within columns.
- Add and delete cards, with per-user Supabase authentication and persistence.
- Day and Night modes using a high-contrast, three-accent professional palette (Indigo, Amber, Emerald).
- Pre-populated with realistic dummy data on load.

## Tech Stack

- **Framework**: Next.js (App Router, TypeScript) in `frontend/`
- **Styling**: Tailwind CSS, Lucide React icons
- **Drag and Drop**: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- **Unit Testing**: Vitest, React Testing Library
- **Integration Testing**: Playwright

## Project Plan and Execution Checklist

### Phase 1: Scaffold and Test Harness
- [x] Initialize Next.js TypeScript + Tailwind CSS app inside `frontend/`.
- [x] Install `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `lucide-react`, `vitest`, `@testing-library/react`, and `@playwright/test`.
- [x] Configure `vitest.config.mts` and `playwright.config.ts`.
- [x] **Success Criteria**: `frontend/` builds cleanly and test runners execute without configuration errors.

### Phase 2: Core State, Dummy Data, and Unit Tests
- [x] Define pure Kanban types, initial dummy board data (5 columns, cards with title, details, and assignee), and state helpers (`renameColumn`, `addCard`, `deleteCard`, `moveCard`).
- [x] Write rigorous unit tests covering board initialization, column renaming, card creation, card deletion, cross-column moves, and edge cases.
- [x] **Success Criteria**: All Vitest unit tests pass with 100% pass rate before UI assembly.

### Phase 3: UI Implementation (Day/Night Modes and Drag-and-Drop)
- [x] Build the `Cadence` header with Day/Night mode toggle and board summary.
- [x] Build the 5-column Kanban board with inline column renaming, vibrant 3-color contrast accents, and card rendering (title, details, responsible person).
- [x] Implement card creation, card deletion, and smooth drag-and-drop across columns with visual drag overlay.
- [x] Write component unit tests for interactive UI behaviors.
- [x] **Success Criteria**: Production build (`npm run build`) and all unit tests pass; UI renders cleanly in both Day and Night modes.

### Phase 4: Integration Testing and Live Verification
- [x] Write Playwright E2E tests covering initial dummy data, column renaming, adding cards, deleting cards, drag-and-drop between columns, and Day/Night mode switching.
- [x] Run Playwright suite against the running app and fix defects.
- [x] Leave the Next.js server running and verify live accessibility.
- [x] **Success Criteria**: All Playwright integration tests pass and the live app responds on `http://localhost:3000`.

## Running the App

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Supabase setup

The app uses Supabase email/password authentication and stores one private board
per user. Copy `frontend/.env.example` to `frontend/.env.local` and set your
Supabase project URL and publishable key. Do not add a database password or
service-role/secret key to a `NEXT_PUBLIC_` variable.

Apply `frontend/supabase/migrations/20261228120000_create_private_boards.sql`
in the Supabase SQL Editor before signing in. The migration creates the
`public.boards` table and enables Row Level Security so authenticated users can
only access their own board. Configure email confirmation and the allowed
redirect/site URLs in Supabase Authentication settings for your local and
production domains.

## Running Tests

```bash
cd frontend
npm test              # Vitest unit tests
npm run test:e2e      # Playwright integration tests
```
