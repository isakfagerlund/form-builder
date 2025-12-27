'use client';

import { Plus, Type, Mail, AlignLeft, ChevronDown, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { FieldTypeDefinition } from '@/lib/types/form';

interface AddFieldButtonProps {
  onAddField: (type: string) => void;
  fieldTypes: FieldTypeDefinition[];
}

const FIELD_TYPE_ICONS: Record<string, React.ReactNode> = {
  text: <Type className="h-4 w-4" />,
  email: <Mail className="h-4 w-4" />,
  textarea: <AlignLeft className="h-4 w-4" />,
  select: <ChevronDown className="h-4 w-4" />,
  checkbox: <CheckSquare className="h-4 w-4" />,
};

const DEFAULT_ICON = <Type className="h-4 w-4" />;

export function AddFieldButton({ onAddField, fieldTypes }: AddFieldButtonProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add Field
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {fieldTypes.map((fieldType) => (
          <DropdownMenuItem key={fieldType.type} onClick={() => onAddField(fieldType.type)}>
            {FIELD_TYPE_ICONS[fieldType.type] ?? DEFAULT_ICON}
            <span className="ml-2">{fieldType.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
