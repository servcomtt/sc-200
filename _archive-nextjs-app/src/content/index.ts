/**
 * Content registry. Course content is plain JSON so it stays portable and can
 * be read by the report scripts without TypeScript. It is cast to the domain
 * types here and checked at test time by tests/content.test.ts.
 */
import type { RawTable } from '@/lib/kql/engine';
import type { CaseStudy, CourseManifest, KqlExample, KqlExercise, Lab, Lesson, Question, SourceRef } from '@/lib/types';
import courseJson from './course.json';
import sourcesJson from './sources.json';
import labsJson from './labs.json';
import examBankJson from './exam-bank.json';
import casesJson from './cases.json';
import datasetJson from './kql/dataset.json';
import exercisesJson from './kql/exercises.json';
import examplesJson from './kql/examples.json';

import l01 from './lessons/d1-a-air-disruption-device-groups.json';
import l02 from './lessons/d1-a-mde-settings.json';
import l03 from './lessons/d1-a-notifications-tuning.json';
import l04 from './lessons/d1-a-security-policies-asr.json';
import l05 from './lessons/d1-a-sentinel-automation.json';
import l06 from './lessons/d1-b-roles-retention.json';
import l07 from './lessons/d1-b-workbooks-soc-optimization.json';
import l08 from './lessons/d1-c-syslog-activity-ti-custom.json';
import l09 from './lessons/d1-c-windows-events.json';
import l10 from './lessons/d1-d-analytics-mitre-anomalies.json';
import l11 from './lessons/d1-d-custom-detections.json';
import l12 from './lessons/d2-a-cloud-cloudapps.json';
import l13 from './lessons/d2-a-identity.json';
import l14 from './lessons/d2-a-incidents-copilot-cases.json';
import l15 from './lessons/d2-a-office365-purview.json';
import l16 from './lessons/d2-b-endpoint-response.json';
import l17 from './lessons/d2-c-audit-search-graph.json';
import l18 from './lessons/d3-a-kql-hunting.json';
import l19 from './lessons/d3-a-threat-analytics-graphs.json';
import l20 from './lessons/d3-b-sentinel-hunting-lake.json';

export const course = courseJson as unknown as CourseManifest;
export const sources = sourcesJson as unknown as SourceRef[];
export const lessons = [l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11, l12, l13, l14, l15, l16, l17, l18, l19, l20] as unknown as Lesson[];
export const labs = labsJson as unknown as Lab[];
export const examBank = examBankJson as unknown as Question[];
export const caseStudies = casesJson as unknown as CaseStudy[];
export const kqlExercises = exercisesJson as unknown as KqlExercise[];
export const kqlExamples = examplesJson as unknown as KqlExample[];
export const kqlDataset = datasetJson as unknown as { now: string; note: string; tables: Record<string, RawTable> };
