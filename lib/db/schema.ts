import {
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
  boolean,
  jsonb,
  integer,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name'),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Defines what field types are available in the form builder
export const builderSchemas = pgTable('builder_schemas', {
  id: uuid('id').primaryKey().defaultRandom(),
  version: text('version').notNull(), // e.g., "1.0.0"
  componentRegistry: jsonb('component_registry').notNull(), // field types + properties
  createdAt: timestamp('created_at').defaultNow(),
  isActive: boolean('is_active').default(false),
});

// Parent record that groups all versions of a user's form
export const forms = pgTable('forms', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: integer('user_id').references(() => users.id),
  title: text('title').notNull(),
  description: text('description'),
  formType: text('form_type'), // e.g., 'work_report', 'commissioning_protocol'
  publishedVersionId: uuid('published_version_id'), // FK added after formVersions defined
  isArchived: boolean('is_archived').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Immutable snapshots of form structure
export const formVersions = pgTable('form_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  formId: uuid('form_id')
    .notNull()
    .references(() => forms.id),
  builderSchemaId: uuid('builder_schema_id')
    .notNull()
    .references(() => builderSchemas.id),
  versionNumber: integer('version_number').notNull(),
  content: jsonb('content').notNull(), // { schema: JSONSchema, uiSchema: UISchema }
  createdAt: timestamp('created_at').defaultNow(),
  createdBy: integer('created_by').references(() => users.id),
});

// Form submissions
export const submissions = pgTable('submissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  formVersionId: uuid('form_version_id')
    .notNull()
    .references(() => formVersions.id),
  data: jsonb('data').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  metadata: jsonb('metadata'), // IP address, user agent, etc.
});

