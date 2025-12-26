'use client';

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type UseFormRegister, type FieldErrors, type UseFormSetValue } from 'react-hook-form';
import { type UISchemaField } from '@/lib/types/form';

interface SelectFieldProps {
  name: string;
  uiSchema?: UISchemaField;
  options: string[];
  register: UseFormRegister<Record<string, unknown>>;
  setValue: UseFormSetValue<Record<string, unknown>>;
  errors: FieldErrors;
  required?: boolean;
}

export function SelectField({
  name,
  uiSchema,
  options,
  setValue,
  errors,
  required,
}: SelectFieldProps) {
  const label = uiSchema?.['ui:title'] ?? name;
  const placeholder = uiSchema?.['ui:placeholder'] ?? 'Select an option';
  const description = uiSchema?.['ui:description'];
  const enumNames = uiSchema?.['ui:enumNames'];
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
      <Select onValueChange={(value) => setValue(name, value)}>
        <SelectTrigger id={name} aria-invalid={!!error}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option, index) => (
            <SelectItem key={option} value={option}>
              {enumNames?.[index] ?? option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p className="text-sm text-destructive">{error.message as string}</p>
      )}
    </div>
  );
}
