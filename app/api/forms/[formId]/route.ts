import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { forms, formVersions, builderSchemas } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

interface RouteParams {
  params: Promise<{ formId: string }>;
}

// GET /api/forms/[formId] - Get a single form with published version
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { formId } = await params;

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

    // Get published version if exists
    let publishedVersion = null;
    if (form.publishedVersionId) {
      const [version] = await db
        .select()
        .from(formVersions)
        .where(eq(formVersions.id, form.publishedVersionId));
      publishedVersion = version;
    }

    // Get builder schema - use version's schema if exists, otherwise active schema
    let builderSchema = null;
    if (publishedVersion?.builderSchemaId) {
      const [schema] = await db
        .select()
        .from(builderSchemas)
        .where(eq(builderSchemas.id, publishedVersion.builderSchemaId));
      builderSchema = schema;
    } else {
      const [activeSchema] = await db
        .select()
        .from(builderSchemas)
        .where(eq(builderSchemas.isActive, true));
      builderSchema = activeSchema;
    }

    return NextResponse.json({
      ...form,
      publishedVersion,
      builderSchema,
    });
  } catch (error) {
    console.error('Error fetching form:', error);
    return NextResponse.json(
      { error: 'Failed to fetch form' },
      { status: 500 }
    );
  }
}

// PATCH /api/forms/[formId] - Update form metadata
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { formId } = await params;
    const body = await request.json();
    const { title, description, formType } = body;

    const [existingForm] = await db
      .select()
      .from(forms)
      .where(eq(forms.id, formId));

    if (!existingForm) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    const [updatedForm] = await db
      .update(forms)
      .set({
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(formType !== undefined && { formType }),
        updatedAt: new Date(),
      })
      .where(eq(forms.id, formId))
      .returning();

    return NextResponse.json(updatedForm);
  } catch (error) {
    console.error('Error updating form:', error);
    return NextResponse.json(
      { error: 'Failed to update form' },
      { status: 500 }
    );
  }
}
