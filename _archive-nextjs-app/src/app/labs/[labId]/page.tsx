import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LabView } from '@/components/LabView';
import { getLab, labs } from '@/lib/course';

export function generateStaticParams() {
  return labs.map((l) => ({ labId: l.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ labId: string }> }): Promise<Metadata> {
  const { labId } = await params;
  return { title: getLab(labId)?.title ?? 'Lab' };
}

export default async function LabPage({ params }: { params: Promise<{ labId: string }> }) {
  const { labId } = await params;
  if (!getLab(labId)) notFound();
  return <LabView labId={labId} />;
}
