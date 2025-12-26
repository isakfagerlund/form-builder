# Form Builder Architecture Plan

## Overview

This document will be used to brainstorm and plan the architecture for a form builder prototype. We'll explore different approaches, technical decisions, and implementation strategies as we develop the form builder.

## Core Constraints

### 1. Config-Driven Form Builder Schema

The form builder itself is configurable through a database table (`builder_schemas`). This table defines:
- What field types are available to users (text, email, select, checkbox, etc.)
- What properties each field type supports (validation rules, default values, etc.)
- The structure and capabilities of the form builder UI

This allows us to:
- Evolve the builder capabilities without breaking existing forms
- A/B test different builder configurations
- Support different tiers/feature sets for different users
- Update field definitions globally without touching individual forms

### 2. Versioned Builder Schema

The `builder_schemas` table is versioned. Each version represents a snapshot of:
- Available field types
- Field type properties and validation rules
- Builder UI capabilities

When we add new field types or change existing ones, we create a new version of the builder schema rather than modifying existing ones.

### 3. Immutable Form Versions

Forms are stored in two related tables:
- `forms`: The parent record that groups all versions of a user's form
- `form_versions`: Immutable snapshots of the form structure

**Key principles:**
- When a user "edits" a form, we create a new `form_versions` record, not update an existing one
- Each `form_versions` record references a specific `builder_schema` version
- This ensures submissions are always linked to the exact form structure that was live at submission time
- Provides a complete audit trail of all changes

### 4. Version Tracking

Both builder schemas and form versions are versioned:
- Builder schemas use semantic versioning (e.g., v1.0.0, v1.1.0)
- Form versions use incremental version numbers per form (1, 2, 3, etc.)
- Only one form version can be "published" at a time
- Old versions remain accessible for historical data integrity

## Proposed Database Schema

### `builder_schemas` Table

Stores versions of the form builder configuration itself.

```typescript
builder_schemas {
  id: uuid (primary key)
  version: string // Semantic version, e.g., "1.0.0"
  component_registry: jsonb // Defines available field types and their properties
  created_at: timestamp
  is_active: boolean // Only one active version at a time
}
```

**Example `component_registry` structure:**
```json
{
  "fieldTypes": [
    {
      "type": "text",
      "label": "Text Input",
      "properties": {
        "placeholder": { "type": "string", "default": "" },
        "maxLength": { "type": "number", "default": null },
        "required": { "type": "boolean", "default": false }
      },
      "validation": {
        "supported": ["required", "minLength", "maxLength", "pattern"]
      }
    },
    {
      "type": "select",
      "label": "Dropdown",
      "properties": {
        "options": { "type": "array", "default": [] },
        "multiple": { "type": "boolean", "default": false }
      },
      "validation": {
        "supported": ["required"]
      }
    }
  ]
}
```

### `forms` Table

Parent table that groups all versions of a user's form.

```typescript
forms {
  id: uuid (primary key)
  user_id: uuid (foreign key -> users.id)
  title: string
  description: text (nullable)
  published_version_id: uuid (foreign key -> form_versions.id, nullable)
  is_archived: boolean (default: false)
  created_at: timestamp
  updated_at: timestamp
}
```

**Note**: Using `published_version_id` instead of an `is_published` boolean flag on `form_versions` provides:
- Simpler queries: Direct join to get published version
- Database-level guarantee: Only one published version per form (via foreign key)
- No risk of multiple versions being marked as published
- Easier to see "what's live" at a glance

### `form_versions` Table

Immutable snapshots of form structure. Each "edit" creates a new version.

```typescript
form_versions {
  id: uuid (primary key)
  form_id: uuid (foreign key -> forms.id)
  builder_schema_id: uuid (foreign key -> builder_schemas.id)
  version_number: integer // Incremental: 1, 2, 3, etc. (unique per form_id)
  content: jsonb // The actual form structure (fields, layout, etc.)
  created_at: timestamp
  created_by: uuid (foreign key -> users.id, nullable)
}
```

**Note**: The published version is tracked via `forms.published_version_id`, not a boolean flag. This ensures only one published version exists per form at the database level.

**Example `content` structure:**
```json
{
  "fields": [
    {
      "id": "field-1",
      "type": "text",
      "label": "Name",
      "name": "name",
      "required": true,
      "properties": {
        "placeholder": "Enter your name"
      }
    },
    {
      "id": "field-2",
      "type": "select",
      "label": "Country",
      "name": "country",
      "properties": {
        "options": ["USA", "Canada", "Mexico"]
      }
    }
  ],
  "settings": {
    "submitButtonText": "Submit",
    "successMessage": "Thank you!"
  }
}
```

### `submissions` Table

Stores form submissions, linked to specific form versions.

```typescript
submissions {
  id: uuid (primary key)
  form_version_id: uuid (foreign key -> form_versions.id)
  data: jsonb // The submitted form data
  created_at: timestamp
  metadata: jsonb (nullable) // IP address, user agent, etc.
}
```

## Data Flow

### Creating a New Form Version

1. User opens the form builder for an existing form
2. System loads the latest `builder_schema` (the active one)
3. System loads the current published `form_version` via `forms.published_version_id` (if editing) or creates a new form
4. User modifies the form structure
5. On save, system creates a new `form_versions` record:
   - Increments `version_number`
   - Links to the current `builder_schema_id`
   - Stores the form structure in `content` JSONB
   - New version is created as a draft (not linked in `forms.published_version_id`)
6. User can preview/test the new version
7. When ready, user publishes the version (updates `forms.published_version_id` to point to the new version)

### Rendering a Form

1. Public user visits form URL (`/forms/[form_id]`)
2. System queries for the form and joins to `form_versions` via `forms.published_version_id`
3. System loads the associated `builder_schema` version from the `form_version`
4. Form renderer uses both:
   - `builder_schema.component_registry` to understand field types and validation rules
   - `form_version.content` to render the actual form structure
5. On submission, data is stored in `submissions` table with reference to the specific `form_version_id`

### Updating Builder Schema

1. Developer creates new field type or modifies existing one
2. Create new `builder_schemas` record with incremented version
3. Set `is_active` to `true` for new version, `false` for old version
4. New forms will use the new builder schema version
5. Existing forms continue to reference their original builder schema version
6. This ensures old forms continue to work exactly as they were created

## Benefits of This Architecture

1. **Data Integrity**: Submissions are always linked to the exact form structure that was live at submission time
2. **Audit Trail**: Complete history of all form changes
3. **Safety**: Can never break existing forms by updating the builder
4. **Flexibility**: Can evolve the builder capabilities independently of existing forms
5. **Testing**: Can test new builder versions before making them active
6. **Rollback**: Can revert to previous form versions if needed
7. **Analytics**: Can track which builder schema versions are most successful

## Form Content Structure (JSON Schema + uiSchema)

We use a two-schema approach for `form_versions.content`:

1. **JSON Schema**: Defines data shape and validation rules (converts directly to Zod)
2. **uiSchema**: Defines presentation concerns (labels, placeholders, order, etc.)

This separation follows the [react-jsonschema-form](https://rjsf-team.github.io/react-jsonschema-form/docs/api-reference/uiSchema/) convention.

### Example Form Content

```json
{
  "schema": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "properties": {
      "name": {
        "type": "string",
        "minLength": 1,
        "maxLength": 100
      },
      "email": {
        "type": "string",
        "format": "email"
      },
      "country": {
        "type": "string",
        "enum": ["us", "ca", "uk", "de"]
      }
    },
    "required": ["name", "email", "country"]
  },
  "uiSchema": {
    "name": {
      "ui:title": "Full Name",
      "ui:placeholder": "John Doe",
      "ui:autofocus": true
    },
    "email": {
      "ui:title": "Email Address",
      "ui:placeholder": "john@example.com",
      "ui:description": "We'll never share your email"
    },
    "country": {
      "ui:title": "Country",
      "ui:placeholder": "Select a country",
      "ui:enumNames": ["United States", "Canada", "United Kingdom", "Germany"]
    },
    "ui:order": ["name", "email", "country"],
    "ui:submitButtonOptions": {
      "submitText": "Submit"
    }
  }
}
```

### Schema Responsibilities

| Concern | JSON Schema | uiSchema |
|---------|-------------|----------|
| Data types | ✓ | |
| Validation rules | ✓ | |
| Required fields | ✓ | |
| Allowed values (enum) | ✓ | |
| Field labels | | ✓ |
| Placeholders | | ✓ |
| Help text/descriptions | | ✓ |
| Display labels for enums | | ✓ |
| Field order | | ✓ |
| Submit button text | | ✓ |

### Validation Flow

1. JSON Schema stored in `form_versions.content.schema`
2. On form render, convert JSON Schema → Zod schema using Zod 4's native `z.fromJsonSchema()`
3. Use Zod schema with react-hook-form for client-side validation
4. On submit, validate again server-side with same Zod schema
5. Store submission data in `submissions.data`

```typescript
import { z } from "zod/v4";

// Convert JSON Schema to Zod at runtime
const zodSchema = z.fromJsonSchema(formVersion.content.schema);

// Use with react-hook-form
const form = useForm({
  resolver: zodResolver(zodSchema),
});
```

### Error Messages

We use generic error messages based on validation type. These are handled at the form renderer level, not stored in the schema.

```typescript
const defaultErrorMessages: Record<string, string> = {
  required: "This field is required",
  minLength: "Value is too short",
  maxLength: "Value is too long",
  format_email: "Please enter a valid email",
  format_url: "Please enter a valid URL",
  enum: "Please select a valid option",
};
```

This keeps the schema clean and allows centralized error message management. Custom per-field messages can be added later via `ui:errorMessages` if needed.
