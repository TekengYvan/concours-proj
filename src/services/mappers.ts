import { Concourse, Course, Flashcard, QuizBank, ExamBlanc, CheckpointMilestone, SubscriptionPlan, OralQuestion } from '../types';

export function mapConcours(raw: any): Concourse {
  return {
    id: raw.id_code || String(raw.id),
    databaseId: Number(raw.id),
    title: raw.title || '',
    category: raw.category || 'Non renseigné',
    categoryColor: 'emerald',
    icon: 'Award',
    nextSession: raw.session || 'Non renseignée',
    enrolled: Number(raw.candidates_count || 0),
    description: raw.description || '',
    difficulty: 'Non renseigné',
    modulesCount: Array.isArray(raw.modules) ? raw.modules.length : 0,
    requirements: Array.isArray(raw.requirements) ? raw.requirements : [],
    subjects: Array.isArray(raw.subjects) && raw.subjects.length ? raw.subjects : (Array.isArray(raw.modules) ? raw.modules : []),
    examDate: raw.exam_date || undefined,
    registrationDeadline: raw.registration_deadline || undefined,
    careerPaths: Array.isArray(raw.career_paths) ? raw.career_paths : [],
    sourceName: raw.source_name || undefined,
    sourceUrl: raw.source_url || undefined,
    verifiedAt: raw.verified_at || undefined,
  };
}

export function mapContentData<T>(item: any): T {
  return {
    ...(item.data || {}),
    id: String(item.data?.id || item.slug || item.id),
    contentId: Number(item.id),
    title: item.data?.title || item.title,
    concourse: item.data?.concourse || item.concourse_title || 'Tous concours',
    concourseId: item.data?.concourseId || item.concourse_code,
    sourceName: item.source_name || undefined,
    sourceUrl: item.source_url || undefined,
    verifiedAt: item.verified_at || undefined,
  } as T;
}

export const mapCourse = (item: any) => mapContentData<Course>(item);
export const mapFlashcard = (item: any) => mapContentData<Flashcard>(item);
export const mapQuizBank = (item: any) => mapContentData<QuizBank>(item);
export const mapExam = (item: any) => mapContentData<ExamBlanc>(item);
export const mapCheckpoint = (item: any) => mapContentData<CheckpointMilestone>(item);
export const mapPlan = (item: any) => mapContentData<SubscriptionPlan>(item);
export const mapOralBank = (item: any): OralQuestion[] => Array.isArray(item.data?.questions) ? item.data.questions : [];
