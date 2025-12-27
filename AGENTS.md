# AGENTS.md - AI Assistant Guide

This document helps AI coding assistants understand and work effectively with this codebase.

## Project Overview

**Form Builder** - A config-driven form creation and management system that allows users to:
- Create dynamic forms through a versioned builder schema
- Manage form versions with immutable snapshots
- Publish forms for public submission
- Collect and track form submissions

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI:** React 19, Tailwind CSS, shadcn/ui components
- **Language:** TypeScript 5
- **Database:** PostgreSQL via Drizzle ORM
- **Auth:** Supabase Auth (SSR)
- **Validation:** Zod 4 + react-hook-form

## Directory Structure

```
/app                    # Next.js App Router
  /api                  # API routes
    /forms              # Form CRUD endpoints
    /submissions        # Submission endpoint
  /auth                 # Auth pages (login, signup, etc.)
  /forms/[formId]       # Public form submission page
/components
  /ui                   # shadcn/ui components
  /fields               # Form field components (TextField, EmailField, etc.)
  /forms                # Form-related components (FormRenderer)
/lib
  /db                   # Database schema and seed
  /form-types.ts        # TypeScript types for forms
  /supabase             # Supabase client utilities
/drizzle                # Database migrations
```

## Database Schema

5 tables with immutable versioning pattern:

| Table | Purpose |
|-------|---------|
| `users` | User accounts |
| `builder_schemas` | Versioned form builder configurations (field types available) |
| `forms` | Form parent records, links to published version |
| `form_versions` | Immutable form snapshots with JSON Schema + uiSchema |
| `submissions` | Form responses linked to specific form version |

## Key Patterns

### 1. JSON Schema + uiSchema Separation
Forms use two complementary schemas:
- **JSON Schema**: Data structure and validation rules
- **uiSchema**: Presentation (labels, placeholders, help text, field order)

### 2. Immutable Form Versions
- Never update existing form versions - create new ones
- Submissions reference exact form version at submission time
- Provides complete audit trail

### 3. Config-Driven Builder
- Builder capabilities defined in `builder_schemas` table
- Allows evolving form capabilities without breaking existing forms
- Field types: text, email, textarea, select, checkbox

### 4. Runtime Zod Conversion
- JSON Schema converted to Zod schema at runtime via `z.fromJSONSchema()`
- Validation runs on both client (react-hook-form) and server

## Important Files

| File | Purpose |
|------|---------|
| `lib/db/schema.ts` | Drizzle database schema definitions |
| `lib/form-types.ts` | TypeScript types for forms (JSONSchema, UISchema, etc.) |
| `components/forms/FormRenderer.tsx` | Main form rendering with validation |
| `components/fields/*.tsx` | Individual field components |
| `app/api/forms/route.ts` | Form list/create API |
| `app/api/submissions/route.ts` | Form submission API |

## Development Commands

```bash
bun dev          # Start development server
bun run build    # Production build
bun run db:seed  # Seed database with initial builder schema
bun run lint     # Run ESLint
```

## Coding Guidelines

1. **Use existing components** - Check `/components/ui` for shadcn/ui components before creating new ones
2. **Follow immutable versioning** - Create new form versions, never update existing ones
3. **Validate with Zod** - Both client-side (react-hook-form) and server-side
4. **Use Drizzle ORM** - All database operations through Drizzle, see `lib/db/schema.ts`
5. **Type everything** - Use types from `lib/form-types.ts` for form-related code

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/forms` | List all non-archived forms |
| POST | `/api/forms` | Create new form |
| GET | `/api/forms/[formId]` | Get form with published version |
| POST | `/api/forms/[formId]/versions` | Create new form version |
| POST | `/api/forms/[formId]/publish` | Publish a form version |
| POST | `/api/submissions` | Submit form data |
