'use client';

import { useForm, type FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v4';
import { Button } from '@/components/ui/button';
import {
  TextField,
  EmailField,
  SelectField,
  TextareaField,
  CheckboxField,
} from '@/components/form-fields';
import {
  type FormContent,
  type UISchemaField,
  type JSONSchemaProperty,
} from '@/lib/types/form';

interface FormRendererProps {
  formContent: FormContent;
  formVersionId: string;
  onSubmit?: (data: Record<string, unknown>) => Promise<void>;
}

export function FormRenderer({
  formContent,
  formVersionId,
  onSubmit,
}: FormRendererProps) {
  const { schema, uiSchema } = formContent;

  // Convert JSON Schema to Zod schema (cast to any for dynamic schema compatibility)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zodSchema = z.fromJSONSchema(schema as any);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(zodSchema as any),
  });

  // Get field order from uiSchema or use schema property order
  const fieldOrder =
    (uiSchema['ui:order'] as string[]) ?? Object.keys(schema.properties);

  const submitButtonOptions = uiSchema['ui:submitButtonOptions'] as
    | { submitText?: string; className?: string }
    | undefined;

  const handleFormSubmit = async (data: Record<string, unknown>) => {
    if (onSubmit) {
      await onSubmit(data);
    } else {
      // Default: POST to submissions API
      await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formVersionId,
          data,
        }),
      });
    }
  };

  const renderField = (fieldName: string) => {
    const fieldSchema = schema.properties[fieldName] as JSONSchemaProperty;
    const fieldUiSchema = uiSchema[fieldName] as UISchemaField | undefined;
    const isRequired = schema.required?.includes(fieldName) ?? false;

    if (!fieldSchema) return null;

    // Determine field type based on JSON Schema
    const fieldType = fieldSchema.type;
    const format = fieldSchema.format;
    const hasEnum = !!fieldSchema.enum;

    // Select field (has enum)
    if (hasEnum && fieldSchema.enum) {
      return (
        <SelectField
          key={fieldName}
          name={fieldName}
          uiSchema={fieldUiSchema}
          options={fieldSchema.enum}
          register={register}
          setValue={setValue}
          errors={errors}
          required={isRequired}
        />
      );
    }

    // Email field
    if (fieldType === 'string' && format === 'email') {
      return (
        <EmailField
          key={fieldName}
          name={fieldName}
          uiSchema={fieldUiSchema}
          register={register}
          errors={errors}
          required={isRequired}
        />
      );
    }

    // Checkbox field
    if (fieldType === 'boolean') {
      return (
        <CheckboxField
          key={fieldName}
          name={fieldName}
          uiSchema={fieldUiSchema}
          setValue={setValue}
          watch={watch}
          errors={errors}
          required={isRequired}
        />
      );
    }

    // Textarea (check for ui:widget or long maxLength)
    const widget = fieldUiSchema?.['ui:widget'];
    if (widget === 'textarea') {
      return (
        <TextareaField
          key={fieldName}
          name={fieldName}
          uiSchema={fieldUiSchema}
          register={register}
          errors={errors}
          required={isRequired}
        />
      );
    }

    // Default: text field
    return (
      <TextField
        key={fieldName}
        name={fieldName}
        uiSchema={fieldUiSchema}
        register={register}
        errors={errors}
        required={isRequired}
      />
    );
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {fieldOrder.map((fieldName) => renderField(fieldName))}
      <Button
        type="submit"
        disabled={isSubmitting}
        className={submitButtonOptions?.className}
      >
        {isSubmitting
          ? 'Submitting...'
          : submitButtonOptions?.submitText ?? 'Submit'}
      </Button>
    </form>
  );
}
