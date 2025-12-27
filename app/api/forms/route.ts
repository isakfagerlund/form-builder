import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { forms } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/forms - List all forms (optionally filter by formType)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const formType = searchParams.get('formType');

    const conditions = [eq(forms.isArchived, false)];
    if (formType) {
      conditions.push(eq(forms.formType, formType));
    }

    const allForms = await db
      .select()
      .from(forms)
      .where(and(...conditions));

    return NextResponse.json(allForms);
  } catch (error) {
    console.error('Error fetching forms:', error);
    return NextResponse.json(
      { error: 'Failed to fetch forms' },
      { status: 500 }
    );
  }
}

// POST /api/forms - Create a new form
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, formType } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const [newForm] = await db
      .insert(forms)
      .values({
        title,
        description,
        formType,
      })
      .returning();

    return NextResponse.json(newForm, { status: 201 });
  } catch (error) {
    console.error('Error creating form:', error);
    return NextResponse.json(
      { error: 'Failed to create form' },
      { status: 500 }
    );
  }
}
