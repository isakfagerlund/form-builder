'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { type FieldErrors, type UseFormSetValue, type UseFormWatch } from 'react-hook-form';
import { type UISchemaField } from '@/lib/types/form';

interface CheckboxFieldProps {
  name: string;
  uiSchema?: UISchemaField;
  setValue: UseFormSetValue<Record<string, unknown>>;
  watch: UseFormWatch<Record<string, unknown>>;
  errors: FieldErrors;
  required?: boolean;
}

export function CheckboxField({
  name,
  uiSchema,
  setValue,
  watch,
  errors,
  required,
}: CheckboxFieldProps) {
  const label = uiSchema?.['ui:title'] ?? name;
  const description = uiSchema?.['ui:description'];
  const error = errors[name];
  const checked = watch(name) as boolean;

  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          id={name}
          checked={checked}
          onCheckedChange={(value) => setValue(name, value)}
          aria-invalid={!!error}
        />
        <Label htmlFor={name} className="cursor-pointer">
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      </div>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {error && (
        <p className="text-sm text-destructive">{error.message as string}</p>
      )}
    </div>
  );
}
