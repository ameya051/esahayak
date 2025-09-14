"use server";
import db from '@/db';
import { buyersTable, buyerHistoryTable } from '@/db/schema';
import { z } from 'zod';
import { eq } from 'drizzle-orm';

// Reuse validation on server (mirror of client shape, enforce bhk rule)
const serverSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().regex(/^\d{10,15}$/),
  city: z.string().min(1),
  propertyType: z.enum(['apartment','villa','plot','office','retail']),
  bhk: z.enum(['1bhk','2bhk','3bhk','4bhk','studio']).optional(),
  purpose: z.enum(['buy','rent']),
  budgetMin: z.coerce.number(),
  budgetMax: z.coerce.number(),
  timeline: z.enum(['0-3m','3-6m','>6m','Exploring']),
  source: z.enum(['Website','Referral','Walk-in','Call','Other']).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string().min(1)).optional(),
});

// Placeholder current user id; integrate auth later
async function getCurrentUserId() {
  return 1; // TODO: replace with real session user id
}

export async function createBuyer(input: unknown) {
  const parsed = serverSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: 'Validation failed',
      errorFields: Object.fromEntries(parsed.error.issues.map(i => [i.path[0] as string, i.message]))
    };
  }
  const data = parsed.data;
  const needsBhk = ['apartment','villa'].includes(data.propertyType);
  if (needsBhk && !data.bhk) {
    return { error: 'BHK required', errorFields: { bhk: 'Required for selected property type' } };
  }
  if (data.budgetMax < data.budgetMin) {
    return { error: 'Budget range invalid', errorFields: { budgetMax: 'Must be >= Min' } };
  }
  const ownerId = await getCurrentUserId();
  // Insert buyer
  const inserted = await db.insert(buyersTable).values({
    fullName: data.fullName,
    email: data.email || null,
    phone: data.phone,
    city: data.city as any,
    propertyType: data.propertyType as any,
    bhk: data.bhk as any,
    purpose: data.purpose as any,
    budgetMin: data.budgetMin,
    budgetMax: data.budgetMax,
    timeline: data.timeline as any,
    source: data.source as any,
    status: 'New',
    notes: data.notes || null,
    tags: data.tags && data.tags.length ? data.tags : null,
    ownerId,
  }).returning({ id: buyersTable.id });
  const buyerId = inserted[0].id;

  // History diff: initial creation (treat all provided fields as new)
  const diff: Record<string, any> = {};
  for (const [k,v] of Object.entries(data)) {
    if (v !== undefined && v !== '') {
      diff[k] = { old: null, new: v };
    }
  }
  await db.insert(buyerHistoryTable).values({
    buyerId,
    changedBy: ownerId,
    diff,
  });

  return { id: buyerId };
}
