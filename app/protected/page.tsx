'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Pencil, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  FORM_TYPE_OPTIONS,
  FORM_TYPE_LABELS,
  type FormType,
} from '@/lib/constants/form-types';

interface Form {
  id: string;
  title: string;
  description: string | null;
  formType: FormType | null;
  publishedVersionId: string | null;
  createdAt: string;
}

export default function FormsPage() {
  const [forms, setForms] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFormTitle, setNewFormTitle] = useState('');
  const [newFormType, setNewFormType] = useState<FormType | ''>('');
  const [filterType, setFilterType] = useState<FormType | 'all'>('all');

  useEffect(() => {
    loadForms();
  }, [filterType]);

  async function loadForms() {
    try {
      const params = new URLSearchParams();
      if (filterType !== 'all') {
        params.set('formType', filterType);
      }
      const response = await fetch(`/api/forms?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setForms(data);
      }
    } catch (error) {
      console.error('Error loading forms:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateForm(e: React.FormEvent) {
    e.preventDefault();
    if (!newFormTitle.trim()) return;

    setIsCreating(true);
    try {
      const response = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newFormTitle,
          formType: newFormType || null,
        }),
      });

      if (response.ok) {
        const newForm = await response.json();
        setForms([newForm, ...forms]);
        setNewFormTitle('');
        setNewFormType('');
        setShowCreateForm(false);
      }
    } catch (error) {
      console.error('Error creating form:', error);
    } finally {
      setIsCreating(false);
    }
  }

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
        <h1 className="text-2xl font-bold">My Forms</h1>
        <div className="flex items-center gap-4">
          <Select
            value={filterType}
            onValueChange={(value) => setFilterType(value as FormType | 'all')}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {FORM_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Form
          </Button>
        </div>
      </div>

      {showCreateForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create New Form</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateForm} className="flex gap-4">
              <div className="flex-1 space-y-2">
                <Label htmlFor="title">Form Title</Label>
                <Input
                  id="title"
                  value={newFormTitle}
                  onChange={(e) => setNewFormTitle(e.target.value)}
                  placeholder="Enter form title..."
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label>Form Type</Label>
                <Select
                  value={newFormType}
                  onValueChange={(value) => setNewFormType(value as FormType)}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select type..." />
                  </SelectTrigger>
                  <SelectContent>
                    {FORM_TYPE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-2">
                <Button type="submit" disabled={isCreating || !newFormTitle.trim()}>
                  {isCreating ? 'Creating...' : 'Create'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewFormTitle('');
                    setNewFormType('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {forms.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              You don&apos;t have any forms yet.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create your first form
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => (
            <Card key={form.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{form.title}</CardTitle>
                  {form.formType && (
                    <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-md whitespace-nowrap">
                      {FORM_TYPE_LABELS[form.formType]}
                    </span>
                  )}
                </div>
                {form.description && (
                  <CardDescription>{form.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  {form.publishedVersionId ? (
                    <span className="text-green-600">Published</span>
                  ) : (
                    <span>Draft</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button asChild size="sm">
                    <Link href={`/protected/forms/${form.id}/edit`}>
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit
                    </Link>
                  </Button>
                  {form.publishedVersionId && (
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/forms/${form.id}`} target="_blank">
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
