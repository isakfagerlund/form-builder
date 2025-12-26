import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { forms, formVersions } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { FormRenderer } from '@/components/form-renderer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { type FormContent } from '@/lib/types/form';

interface PageProps {
  params: Promise<{ formId: string }>;
}

export default async function PublicFormPage({ params }: PageProps) {
  const { formId } = await params;

  // Fetch the form
  const [form] = await db
    .select()
    .from(forms)
    .where(eq(forms.id, formId));

  if (!form || !form.publishedVersionId) {
    notFound();
  }

  // Fetch the published version
  const [publishedVersion] = await db
    .select()
    .from(formVersions)
    .where(eq(formVersions.id, form.publishedVersionId));

  if (!publishedVersion) {
    notFound();
  }

  const formContent = publishedVersion.content as FormContent;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>{form.title}</CardTitle>
          {form.description && (
            <CardDescription>{form.description}</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <FormRenderer
            formContent={formContent}
            formVersionId={publishedVersion.id}
          />
        </CardContent>
      </Card>
    </div>
  );
}
