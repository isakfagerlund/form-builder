import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { forms, formVersions } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

interface RouteParams {
  params: Promise<{ formId: string }>;
}

// POST /api/forms/[formId]/publish - Publish a form version
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { formId } = await params;
    const body = await request.json();
    const { versionId } = body;

    if (!versionId) {
      return NextResponse.json(
        { error: 'versionId is required' },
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

    // Verify version exists and belongs to this form
    const [version] = await db
      .select()
      .from(formVersions)
      .where(eq(formVersions.id, versionId));

    if (!version || version.formId !== formId) {
      return NextResponse.json(
        { error: 'Version not found or does not belong to this form' },
        { status: 404 }
      );
    }

    // Update the form's published version
    const [updatedForm] = await db
      .update(forms)
      .set({
        publishedVersionId: versionId,
        updatedAt: new Date(),
      })
      .where(eq(forms.id, formId))
      .returning();

    return NextResponse.json({
      message: 'Form published successfully',
      form: updatedForm,
    });
  } catch (error) {
    console.error('Error publishing form:', error);
    return NextResponse.json(
      { error: 'Failed to publish form' },
      { status: 500 }
    );
  }
}
