import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { forms, formVersions, builderSchemas } from '@/lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';

interface RouteParams {
  params: Promise<{ formId: string }>;
}

// POST /api/forms/[formId]/versions - Create a new form version
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { formId } = await params;
    const body = await request.json();
    const { content } = body; // { schema: JSONSchema, uiSchema: UISchema }

    if (!content || !content.schema || !content.uiSchema) {
      return NextResponse.json(
        { error: 'Content with schema and uiSchema is required' },
        { status: 400 }
      );
    }

    // Verify form exists
    const [form] = await db
      .select()
      .from(forms)
      .where(eq(forms.id, formId));

    if (!form) {
      return NextResponse.json(
        { error: 'Form not found' },
        { status: 404 }
      );
    }

    // Get the active builder schema
    const [activeBuilderSchema] = await db
      .select()
      .from(builderSchemas)
      .where(eq(builderSchemas.isActive, true));

    if (!activeBuilderSchema) {
      return NextResponse.json(
        { error: 'No active builder schema found' },
        { status: 500 }
      );
    }

    // Get the latest version number for this form
    const [latestVersion] = await db
      .select({ versionNumber: formVersions.versionNumber })
      .from(formVersions)
      .where(eq(formVersions.formId, formId))
      .orderBy(desc(formVersions.versionNumber))
      .limit(1);

    const nextVersionNumber = (latestVersion?.versionNumber ?? 0) + 1;

    // Create new version
    const [newVersion] = await db
      .insert(formVersions)
      .values({
        formId,
        builderSchemaId: activeBuilderSchema.id,
        versionNumber: nextVersionNumber,
        content,
      })
      .returning();

    return NextResponse.json(newVersion, { status: 201 });
  } catch (error) {
    console.error('Error creating form version:', error);
    return NextResponse.json(
      { error: 'Failed to create form version' },
      { status: 500 }
    );
  }
}
