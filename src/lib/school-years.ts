export const schoolYearIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export type SchoolYearId = (typeof schoolYearIds)[number];

/** 1 to 9 are the years of fundamental school; 10 to 12 are the three of high school. */
export const schoolYearName = (id: SchoolYearId): string => (id <= 9 ? `${id}º ano` : `${id - 9}ª série do médio`);
export const schoolYearSlug = (id: SchoolYearId): string => (id <= 9 ? `${id}-ano` : `${id - 9}-serie`);
