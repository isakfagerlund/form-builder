import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { submissions, formVersions } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';

// POST /api/submissions - Submit form data
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { formVersionId, data } = body;

    if (!formVersionId || !data) {
      return NextResponse.json(
        { error: 'formVersionId and data are required' },
        { status: 400 }
      );
    }

    // Verify form version exists
    const [version] = await db
      .select()
      .from(formVersions)
      .where(eq(formVersions.id, formVersionId));

    if (!version) {
      return NextResponse.json(
        { error: 'Form version not found' },
        { status: 404 }
      );
    }

    // Collect metadata
    const headersList = await headers();
    const metadata = {
      userAgent: headersList.get('user-agent'),
      submittedAt: new Date().toISOString(),
    };

    // Create submission
    const [submission] = await db
      .insert(submissions)
      .values({
        formVersionId,
        data,
        metadata,
      })
      .returning();

    return NextResponse.json(
      { message: 'Submission received', id: submission.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating submission:', error);
    return NextResponse.json(
      { error: 'Failed to submit form' },
      { status: 500 }
    );
  }
}
