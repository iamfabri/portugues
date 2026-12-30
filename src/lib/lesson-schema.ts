import { z } from 'astro/zod';
import { areaIds, areas, groupIds } from './areas.ts';
import { skillCodes } from './curriculum.ts';
import { schoolYearIds } from './school-years.ts';

const text = z.string().trim().min(1);

const choiceExercise = z
  .strictObject({
    type: z.literal('choice'),
    question: text,
    options: z.array(text).min(2),
    answer: text,
    explanation: text,
  })
  .refine((exercise) => exercise.options.includes(exercise.answer), {
    message: 'answer must be exactly one of the options',
    path: ['answer'],
  })
  .refine((exercise) => new Set(exercise.options).size === exercise.options.length, {
    message: 'options must not repeat',
    path: ['options'],
  });

const gapExercise = z.strictObject({
  type: z.literal('gap'),
  question: text,
  answers: z.array(text).min(1),
  explanation: text,
});

// Strict on purpose: a typo such as "exercices" must fail the build, not be ignored.
export const lessonSchema = z.strictObject({
  title: text,
  // Optional, more specific text for the browser tab and search results; the h1 keeps `title`.
  seoTitle: text.max(50).optional(),
  description: text.max(160),
  area: z.enum(areaIds),
  // Section of the area page, listed in areas.ts.
  group: z.enum(groupIds),
  level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  // School years the lesson serves, listed in school-years.ts.
  years: z
    .array(z.literal(schoolYearIds))
    .refine((years) => new Set(years).size === years.length, { message: 'years must not repeat' })
    .default([]),
  order: z.number().int().positive(),
  minutes: z.number().int().positive(),
  // Curriculum skill codes, listed in curriculum.ts.
  skills: z
    .array(z.enum(skillCodes))
    .max(3)
    .refine((codes) => new Set(codes).size === codes.length, { message: 'skills must not repeat' })
    .default([]),
  // Ids of related lessons, shown at the end of the lesson. The build fails if one is missing.
  related: z.array(text).default([]),
  // Recommended next lesson. Omit for the next one in the same area (by `order`); null for none.
  next: text.nullable().optional(),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  // Text the exercises ask about. It is repeated with them, so a printed sheet is complete.
  passage: z.strictObject({ title: text, paragraphs: z.array(text).min(1) }).optional(),
  exercises: z.array(z.discriminatedUnion('type', [choiceExercise, gapExercise])).default([]),
}).refine((lesson) => areas.some((area) => area.id === lesson.area && area.groups.some((group) => group.id === lesson.group)), {
  message: 'group does not belong to the area',
  path: ['group'],
});

export type Lesson = z.infer<typeof lessonSchema>;
export type Exercise = Lesson['exercises'][number];
