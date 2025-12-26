import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { forms, formVersions } from '@/lib/db/schema';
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

    return NextResponse.json({
      ...form,
      publishedVersion,
    });
  } catch (error) {
    console.error('Error fetching form:', error);
    return NextResponse.json(
      { error: 'Failed to fetch form' },
      { status: 500 }
    );
  }
}
