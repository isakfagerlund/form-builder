import type { FormContent, JSONSchema, UISchema, JSONSchemaProperty, FieldTypeDefinition } from './form';

export type FieldType = string;

export interface EditorField {
  id: string;
  type: FieldType;
  key: string;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[]; // for select only
}

function getSchemaForType(
  type: FieldType,
  options?: string[],
  fieldTypeDefs?: FieldTypeDefinition[]
): JSONSchemaProperty {
  const fieldDef = fieldTypeDefs?.find((f) => f.type === type);
  if (fieldDef) {
    const schema = { ...fieldDef.jsonSchema } as JSONSchemaProperty;
    if (type === 'select' && options) {
      schema.enum = options;
    }
    return schema;
  }

  // Fallback for legacy support
  switch (type) {
    case 'email':
      return { type: 'string', format: 'email' };
    case 'checkbox':
      return { type: 'boolean' };
    case 'select':
      return { type: 'string', enum: options ?? ['Option 1', 'Option 2'] };
    case 'text':
    case 'textarea':
    default:
      return { type: 'string' };
  }
}

export function toFormContent(
  fields: EditorField[],
  fieldTypeDefs?: FieldTypeDefinition[]
): FormContent {
  const schema: JSONSchema = {
    type: 'object',
    properties: {},
    required: [],
  };
  const uiSchema: UISchema = {
    'ui:order': fields.map((f) => f.key),
  };

  for (const field of fields) {
    schema.properties[field.key] = getSchemaForType(field.type, field.options, fieldTypeDefs);
    if (field.required) {
      schema.required = schema.required ?? [];
      schema.required.push(field.key);
    }

    uiSchema[field.key] = {
      'ui:title': field.label,
      ...(field.placeholder ? { 'ui:placeholder': field.placeholder } : {}),
      ...(field.type === 'textarea' ? { 'ui:widget': 'textarea' } : {}),
    };
  }

  return { schema, uiSchema };
}

export function createDefaultField(
  type: FieldType,
  fieldTypeDefs?: FieldTypeDefinition[]
): EditorField {
  const id = crypto.randomUUID();
  const key = `field_${id.slice(0, 8)}`;
  const fieldDef = fieldTypeDefs?.find((f) => f.type === type);
  const label = fieldDef?.label ?? type;

  return {
    id,
    type,
    key,
    label,
    required: false,
    ...(type === 'select' ? { options: ['Option 1', 'Option 2'] } : {}),
  };
}
