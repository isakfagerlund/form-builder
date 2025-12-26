'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type UseFormRegister, type FieldErrors } from 'react-hook-form';
import { type UISchemaField } from '@/lib/types/form';

interface EmailFieldProps {
  name: string;
  uiSchema?: UISchemaField;
  register: UseFormRegister<Record<string, unknown>>;
  errors: FieldErrors;
  required?: boolean;
}

export function EmailField({
  name,
  uiSchema,
  register,
  errors,
  required,
}: EmailFieldProps) {
  const label = uiSchema?.['ui:title'] ?? name;
  const placeholder = uiSchema?.['ui:placeholder'];
  const description = uiSchema?.['ui:description'];
  const error = errors[name];

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      <Input
        id={name}
        type="email"
        placeholder={placeholder}
        {...register(name)}
        aria-invalid={!!error}
      />
      {error && (
        <p className="text-sm text-destructive">{error.message as string}</p>
      )}
    </div>
  );
}
