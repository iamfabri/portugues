import type { APIRoute } from 'astro';
import { areas, hasContent } from '../lib/areas';
import { getPublishedLessons } from '../lib/lessons';
import { schoolYearIds, schoolYearSlug } from '../lib/school-years';
import { url } from '../lib/url';

/** Sitemap of this portal only: a sitemap may list only addresses inside its own folder. */
export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://iamfabri.com/');
  const lessons = await getPublishedLessons();

  const paths = [
    url(),
    ...areas.filter((area) => hasContent(area.id, lessons)).map((area) => url(`${area.id}/`)),
    ...lessons.map((lesson) => url(`aulas/${lesson.id}/`)),
    url('niveis/'),
    url('anos/'),
    ...schoolYearIds.filter((id) => lessons.some((lesson) => lesson.data.years.includes(id))).map((id) => url(`anos/${schoolYearSlug(id)}/`)),
    url('nivelamento/'),
    url('bncc/'),
    url('busca/'),
    url('sobre/'),
    url('contato/'),
    url('privacidade/'),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${new URL(path, origin).href}</loc></url>`).join('\n')}
</urlset>
`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
