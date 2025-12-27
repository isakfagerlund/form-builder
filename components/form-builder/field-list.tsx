'use client';

import { useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import type { EditorField } from '@/lib/types/editor';
import type { FieldTypeDefinition } from '@/lib/types/form';

interface FieldListProps {
  fields: EditorField[];
  onFieldsChange: (fields: EditorField[]) => void;
  fieldTypes: FieldTypeDefinition[];
}

export function FieldList({ fields, onFieldsChange, fieldTypes }: FieldListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getFieldLabel = (type: string) => {
    const def = fieldTypes.find((f) => f.type === type);
    return def?.label ?? type;
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= fields.length) return;

    const newFields = [...fields];
    [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];
    onFieldsChange(newFields);
  };

  const deleteField = (index: number) => {
    const newFields = fields.filter((_, i) => i !== index);
    onFieldsChange(newFields);
    if (fields[index].id === expandedId) {
      setExpandedId(null);
    }
  };

  const updateField = (index: number, updates: Partial<EditorField>) => {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], ...updates };
    onFieldsChange(newFields);
  };

  const addOption = (index: number) => {
    const field = fields[index];
    const options = field.options ?? [];
    updateField(index, { options: [...options, `Option ${options.length + 1}`] });
  };

  const updateOption = (fieldIndex: number, optionIndex: number, value: string) => {
    const field = fields[fieldIndex];
    const options = [...(field.options ?? [])];
    options[optionIndex] = value;
    updateField(fieldIndex, { options });
  };

  const removeOption = (fieldIndex: number, optionIndex: number) => {
    const field = fields[fieldIndex];
    const options = (field.options ?? []).filter((_, i) => i !== optionIndex);
    updateField(fieldIndex, { options });
  };

  if (fields.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No fields yet. Add a field to get started.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {fields.map((field, index) => (
        <div key={field.id} className="border rounded-lg">
          <div
            className="flex items-center gap-2 p-3 cursor-pointer hover:bg-muted/50"
            onClick={() => setExpandedId(expandedId === field.id ? null : field.id)}
          >
            <Badge variant="secondary" className="text-xs">
              {getFieldLabel(field.type)}
            </Badge>
            <span className="flex-1 font-medium">{field.label}</span>
            {field.required && (
              <Badge variant="outline" className="text-xs">
                Required
              </Badge>
            )}
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => moveField(index, -1)}
                disabled={index === 0}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => moveField(index, 1)}
                disabled={index === fields.length - 1}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => deleteField(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {expandedId === field.id && (
            <div className="border-t p-4 space-y-4 bg-muted/30">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={`label-${field.id}`}>Label</Label>
                  <Input
                    id={`label-${field.id}`}
                    value={field.label}
                    onChange={(e) => updateField(index, { label: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`placeholder-${field.id}`}>Placeholder</Label>
                  <Input
                    id={`placeholder-${field.id}`}
                    value={field.placeholder ?? ''}
                    onChange={(e) => updateField(index, { placeholder: e.target.value })}
                    placeholder="Enter placeholder text..."
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id={`required-${field.id}`}
                  checked={field.required}
                  onCheckedChange={(checked) =>
                    updateField(index, { required: checked === true })
                  }
                />
                <Label htmlFor={`required-${field.id}`} className="cursor-pointer">
                  Required field
                </Label>
              </div>

              {field.type === 'select' && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  <div className="space-y-2">
                    {(field.options ?? []).map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center gap-2">
                        <Input
                          value={option}
                          onChange={(e) => updateOption(index, optionIndex, e.target.value)}
                          placeholder={`Option ${optionIndex + 1}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          onClick={() => removeOption(index, optionIndex)}
                          disabled={(field.options?.length ?? 0) <= 1}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addOption(index)}
                    className="mt-2"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Option
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
