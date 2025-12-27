import type { FormType } from '@/lib/constants/form-types';

// Form entity type
export interface Form {
  id: string;
  userId: number | null;
  title: string;
  description: string | null;
  formType: FormType | null;
  publishedVersionId: string | null;
  isArchived: boolean | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

// JSON Schema types (subset we support)
export interface JSONSchemaProperty {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  format?: 'email' | 'url' | 'date' | 'date-time';
  enum?: string[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
}

export interface JSONSchema {
  $schema?: string;
  type: 'object';
  properties: Record<string, JSONSchemaProperty>;
  required?: string[];
}

// UI Schema types (following react-jsonschema-form convention)
export interface UISchemaField {
  'ui:title'?: string;
  'ui:description'?: string;
  'ui:placeholder'?: string;
  'ui:help'?: string;
  'ui:autofocus'?: boolean;
  'ui:disabled'?: boolean;
  'ui:readonly'?: boolean;
  'ui:widget'?: string;
  'ui:enumNames'?: string[];
  'ui:classNames'?: string;
}

export interface UISchema {
  [fieldName: string]: UISchemaField | string[] | SubmitButtonOptions | undefined;
  'ui:order'?: string[];
  'ui:submitButtonOptions'?: SubmitButtonOptions;
}

export interface SubmitButtonOptions {
  submitText?: string;
  disabled?: boolean;
  className?: string;
}

// Combined form content stored in form_versions.content
export interface FormContent {
  schema: JSONSchema;
  uiSchema: UISchema;
}

// Component registry stored in builder_schemas.component_registry
export interface FieldTypeDefinition {
  type: string;
  label: string;
  jsonSchema: Partial<JSONSchemaProperty>;
  supportedValidations: string[];
}

export interface ComponentRegistry {
  fieldTypes: FieldTypeDefinition[];
}

// Generic error messages
export const defaultErrorMessages: Record<string, string> = {
  required: 'This field is required',
  minLength: 'Value is too short',
  maxLength: 'Value is too long',
  format_email: 'Please enter a valid email',
  format_url: 'Please enter a valid URL',
  enum: 'Please select a valid option',
};
