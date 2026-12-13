import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LessonView } from '@/components/LessonView';
import { getLesson, lessons } from '@/lib/course';

export function generateStaticParams() {
  return lessons.map((l) => ({ lessonId: l.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: getLesson(lessonId)?.title ?? 'Lesson' };
}

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  if (!getLesson(lessonId)) notFound();
  return <LessonView lessonId={lessonId} />;
}
