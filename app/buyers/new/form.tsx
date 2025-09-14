"use client";
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createBuyer } from './actions';

const baseSchema = z.object({
  fullName: z.string().min(2, 'Name too short'),
  email: z.email('Invalid email').optional().or(z.literal('')),
  phone: z.string().regex(/^\d{10,15}$/, 'Phone must be 10-15 digits'),
  city: z.string().min(1, 'City required'),
  propertyType: z.enum(['apartment','villa','plot','office','retail']),
  bhk: z.enum(['1bhk','2bhk','3bhk','4bhk','studio']).optional(),
  purpose: z.enum(['buy','rent']),
  budgetMin: z.coerce.number().int().nonnegative(),
  budgetMax: z.coerce.number().int().nonnegative(),
  timeline: z.enum(['0-3m','3-6m','>6m','Exploring']),
  source: z.enum(['Website','Referral','Walk-in','Call','Other']).optional(),
  notes: z.string().max(1000, 'Max 1000 chars').optional(),
  tags: z.array(z.string().min(1)).default([]),
});

const schema = baseSchema
  .refine(data => {
    const needsBhk = ['apartment','villa'].includes(data.propertyType);
    return !needsBhk || !!data.bhk;
  }, { message: 'BHK required for selected property type', path: ['bhk'] })
  .refine(data => data.budgetMax >= data.budgetMin, { message: 'Max must be >= Min', path: ['budgetMax'] });

export type FormSchema = z.infer<typeof baseSchema>;
export type NewBuyerInput = FormSchema; // alias for external usage

export default function NewBuyerForm() {
  const [tagInput, setTagInput] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting }, setError } = useForm<FormSchema>({
    resolver: zodResolver(schema as any),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      city: '',
      propertyType: 'apartment',
      bhk: undefined,
      purpose: 'buy',
      budgetMin: 0,
      budgetMax: 0,
      timeline: 'Exploring',
      source: undefined,
      notes: '',
      tags: []
    }
  });

  const propertyType = watch('propertyType');
  const tags = watch('tags') || [];
  const needsBhk = ['apartment','villa'].includes(propertyType || '');

  function addTag() {
    if (tagInput.trim()) {
      setValue('tags', [...tags, tagInput.trim()], { shouldDirty: true });
      setTagInput('');
    }
  }
  function removeTag(i: number) {
    setValue('tags', tags.filter((_, idx) => idx !== i), { shouldDirty: true });
  }

  async function onSubmit(values: FormSchema) {
    setServerError(null);
    // If propertyType changed away from requiring bhk, ensure undefined
    const payload = needsBhk ? values : { ...values, bhk: undefined };
    const res = await createBuyer(payload);
    if ((res as any).error) {
      const errRes = res as any;
      if (errRes.errorFields) {
        for (const [field, message] of Object.entries(errRes.errorFields)) {
          setError(field as keyof NewBuyerInput, { message: message as string });
        }
      } else {
        setServerError(errRes.error);
      }
      return;
    }
    window.location.href = `/buyers/${(res as any).id}`;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Full Name" error={errors.fullName?.message}>
          <input className="input" {...register('fullName')} minLength={2} required />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className="input" type="email" {...register('email')} />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <input className="input" {...register('phone')} pattern="\d{10,15}" required />
        </Field>
        <Field label="City" error={errors.city?.message}>
          <input className="input" {...register('city')} required />
        </Field>
        <Field label="Property Type" error={errors.propertyType?.message}>
          <select className="input" {...register('propertyType')}>
            <option value="apartment">Apartment</option>
            <option value="villa">Villa</option>
            <option value="plot">Plot</option>
            <option value="office">Office</option>
            <option value="retail">Retail</option>
          </select>
        </Field>
        {needsBhk && (
          <Field label="BHK" error={errors.bhk?.message}>
            <select className="input" {...register('bhk')} required>
              <option value="">Select</option>
              <option value="1bhk">1 BHK</option>
              <option value="2bhk">2 BHK</option>
              <option value="3bhk">3 BHK</option>
              <option value="4bhk">4 BHK</option>
              <option value="studio">Studio</option>
            </select>
          </Field>
        )}
        <Field label="Purpose" error={errors.purpose?.message}>
          <select className="input" {...register('purpose')}>
            <option value="buy">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </Field>
        <Field label="Budget Min" error={errors.budgetMin?.message}>
          <input className="input" type="number" {...register('budgetMin', { valueAsNumber: true })} />
        </Field>
        <Field label="Budget Max" error={errors.budgetMax?.message}>
          <input className="input" type="number" {...register('budgetMax', { valueAsNumber: true })} />
        </Field>
        <Field label="Timeline" error={errors.timeline?.message}>
          <select className="input" {...register('timeline')}>
            <option value="0-3m">0-3m</option>
            <option value="3-6m">3-6m</option>
            <option value=">6m">&gt;6m</option>
            <option value="Exploring">Exploring</option>
          </select>
        </Field>
        <Field label="Source" error={errors.source?.message}>
          <select className="input" {...register('source')}>
            <option value="">-</option>
            <option value="Website">Website</option>
            <option value="Referral">Referral</option>
            <option value="Walk-in">Walk-in</option>
            <option value="Call">Call</option>
            <option value="Other">Other</option>
          </select>
        </Field>
      </div>
      <Field label="Notes" error={errors.notes?.message}>
        <textarea className="input" {...register('notes')} maxLength={1000} rows={4} />
      </Field>
      <div>
        <label className="block text-sm font-medium mb-1">Tags</label>
        <div className="flex gap-2 mb-2">
          <input className="input flex-1" value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter'){ e.preventDefault(); addTag(); } }} />
          <button type="button" onClick={addTag} className="px-3 py-2 bg-gray-200 rounded">Add</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((t,i)=>(
            <span key={i} className="bg-gray-100 px-2 py-1 rounded text-sm flex items-center gap-1">
              {t}
              <button type="button" onClick={()=>removeTag(i)} className="text-red-500">×</button>
            </span>
          ))}
        </div>
      </div>
      {serverError && <p className="text-red-600 text-sm">{serverError}</p>}
      <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50">
        {isSubmitting ? 'Saving...' : 'Create Lead'}
      </button>
    </form>
  );
}

function Field({ label, error, children }:{ label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <div className="mt-1">{children}</div>
      {error && <span className="text-red-600 text-xs">{error}</span>}
    </label>
  );
}
