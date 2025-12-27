'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormRenderer } from '@/components/form-renderer';
import { FieldList } from '@/components/form-builder/field-list';
import { AddFieldButton } from '@/components/form-builder/add-field-button';
import {
  type EditorField,
  type FieldType,
  createDefaultField,
  toFormContent,
} from '@/lib/types/editor';
import type {
  FormContent,
  FieldTypeDefinition,
  ComponentRegistry,
} from '@/lib/types/form';

interface PageProps {
  params: Promise<{ formId: string }>;
}

export default function FormEditorPage({ params }: PageProps) {
  const { formId } = use(params);
  const router = useRouter();
  const [fields, setFields] = useState<EditorField[]>([]);
  const [formTitle, setFormTitle] = useState<string>('');
  const [fieldTypes, setFieldTypes] = useState<FieldTypeDefinition[]>([]);
  const [schemaVersion, setSchemaVersion] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadForm() {
      try {
        const response = await fetch(`/api/forms/${formId}`);
        if (!response.ok) {
          throw new Error('Failed to load form');
        }
        const data = await response.json();
        setFormTitle(data.title);

        // Load field types from builder schema
        if (data.builderSchema) {
          setSchemaVersion(data.builderSchema.version);
          const registry = data.builderSchema
            .componentRegistry as ComponentRegistry;
          setFieldTypes(registry.fieldTypes ?? []);
        }

        // If there's a published version, load its fields
        if (data.publishedVersion?.content) {
          const content = data.publishedVersion.content as FormContent;
          const loadedFields = contentToFields(content);
          setFields(loadedFields);
        }
      } catch (error) {
        console.error('Error loading form:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadForm();
  }, [formId]);

  const handleAddField = (type: FieldType) => {
    const newField = createDefaultField(type, fieldTypes);
    setFields([...fields, newField]);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const content = toFormContent(fields, fieldTypes);
      const response = await fetch(`/api/forms/${formId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        throw new Error('Failed to save form');
      }

      const version = await response.json();

      // Auto-publish the version
      await fetch(`/api/forms/${formId}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionId: version.id }),
      });

      router.refresh();
    } catch (error) {
      console.error('Error saving form:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const formContent =
    fields.length > 0 ? toFormContent(fields, fieldTypes) : null;

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{formTitle || 'Edit Form'}</h1>
          {schemaVersion && (
            <p className="text-sm text-muted-foreground">
              Builder Schema: v{schemaVersion}
            </p>
          )}
        </div>
        <Button onClick={handleSave} disabled={isSaving || fields.length === 0}>
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save & Publish'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Fields</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FieldList
              fields={fields}
              onFieldsChange={setFields}
              fieldTypes={fieldTypes}
            />
            <AddFieldButton
              onAddField={handleAddField}
              fieldTypes={fieldTypes}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            {formContent ? (
              <FormRenderer
                formContent={formContent}
                formVersionId="preview"
                onSubmit={async (data) => {
                  console.log('Preview submit:', data);
                }}
              />
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                Add fields to see a preview
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Convert stored FormContent back to EditorField array
function contentToFields(content: FormContent): EditorField[] {
  const { schema, uiSchema } = content;
  const fieldOrder =
    (uiSchema['ui:order'] as string[]) ?? Object.keys(schema.properties);

  return fieldOrder.map((key) => {
    const prop = schema.properties[key];
    const ui = uiSchema[key] as
      | { 'ui:title'?: string; 'ui:placeholder'?: string; 'ui:widget'?: string }
      | undefined;

    let type: FieldType = 'text';
    if (prop.type === 'boolean') {
      type = 'checkbox';
    } else if (prop.enum) {
      type = 'select';
    } else if (prop.format === 'email') {
      type = 'email';
    } else if (ui?.['ui:widget'] === 'textarea') {
      type = 'textarea';
    }

    return {
      id: crypto.randomUUID(),
      type,
      key,
      label: ui?.['ui:title'] ?? key,
      placeholder: ui?.['ui:placeholder'],
      required: schema.required?.includes(key) ?? false,
      options: prop.enum,
    };
  });
}
