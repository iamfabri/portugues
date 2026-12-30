import { getCollection, type CollectionEntry } from 'astro:content';
import type { AreaId } from './areas';

export type Lesson = CollectionEntry<'lessons'>;

export async function getPublishedLessons(area?: AreaId) {
  const lessons = await getCollection(
    'lessons',
    ({ data }) => !data.draft && (!area || data.area === area),
  );
  // The early years (level 0) come first; the other levels follow `order` alone.
  return lessons.sort((a, b) => Number(a.data.level > 0) - Number(b.data.level > 0) || a.data.order - b.data.order);
}
