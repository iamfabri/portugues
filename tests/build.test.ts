/**
 * Builds the site at the domain root and under a subdirectory,
 * then checks that every internal link and asset exists.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { areas } from '../src/lib/areas.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const astro = join(root, 'node_modules', 'astro', 'bin', 'astro.mjs');
const outRoot = join(root, '.astro', 'test-dist');

after(() => rmSync(outRoot, { recursive: true, force: true }));

for (const base of ['/', '/portugues/']) {
  describe(`build with base ${base}`, () => {
    const outDir = join(outRoot, base === '/' ? 'root' : 'subdir');

    execFileSync(process.execPath, [astro, 'build', '--outDir', outDir], {
      cwd: root,
      env: { ...process.env, BASE_PATH: base, SITE_URL: 'https://example.com', ASTRO_TELEMETRY_DISABLED: '1' },
      stdio: 'pipe',
    });

    const pages = readdirSync(outDir, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
    const read = (file: string) => readFileSync(join(outDir, file), 'utf8');

    const lessons = readdirSync(join(root, 'src', 'content', 'lessons')).map((file) => file.replace(/\.md$/, ''));
    const areaPages = ['gramatica', 'texto', 'redacao', 'literatura'];

    test('generates the expected pages', () => {
      const expected = ['index.html', '404.html', 'sobre/index.html', 'contato/index.html', 'privacidade/index.html',
        'niveis/index.html', 'nivelamento/index.html', 'bncc/index.html', 'busca/index.html',
        ...areaPages.map((area) => `${area}/index.html`), ...lessons.map((slug) => `aulas/${slug}/index.html`)];
      for (const file of expected) assert.ok(existsSync(join(outDir, file)), `missing ${file}`);
    });

    test('has no broken internal links, assets or anchors', () => {
      for (const page of pages) {
        const html = read(page);
        for (const [, target] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
          if (/^(https?:|data:|mailto:)/.test(target)) continue;
          if (target.startsWith('#')) {
            assert.ok(html.includes(`id="${target.slice(1)}"`), `${page}: missing anchor ${target}`);
            continue;
          }
          assert.ok(target.startsWith(base), `${page}: ${target} ignores base ${base}`);
          const [path, anchor] = target.slice(base.length).split('#');
          const file = path === '' || path!.endsWith('/') ? `${path}index.html` : path!;
          assert.ok(existsSync(join(outDir, file)), `${page}: broken link ${target}`);
          if (anchor) assert.ok(read(file).includes(`id="${anchor}"`), `${page}: missing anchor ${target}`);
        }
      }
    });

    test('every page is in Portuguese, has one h1 and unique ids', () => {
      for (const page of pages) {
        const html = read(page);
        assert.match(html, /<html lang="pt-BR"/);
        assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page}: h1 count`);
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
        assert.equal(new Set(ids).size, ids.length, `${page}: duplicated id`);
      }
    });

    test('publishes a sitemap with every lesson and only built pages', () => {
      const origin = base === '/' ? 'https://example.com/' : 'https://example.com/portugues/';
      const locs = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
      for (const slug of lessons) assert.ok(locs.includes(`${origin}aulas/${slug}/`), `sitemap: missing ${slug}`);
      assert.ok(locs.every((loc) => loc.startsWith(origin) && existsSync(join(outDir, loc.slice(origin.length), 'index.html'))));
      assert.ok(!locs.some((loc) => loc.includes('404')));
      assert.equal(new Set(locs).size, locs.length);
    });

    test('lists the lessons of each area in the order of its sections', () => {
      for (const area of areas) {
        const found = [...read(`${area.id}/index.html`).matchAll(/<h3[^>]*><a href="[^"]*aulas\/([^/"]+)\/"/g)].map((match) => match[1]);
        const expected = lessons
          .map((slug) => ({ slug, source: readFileSync(join(root, 'src', 'content', 'lessons', `${slug}.md`), 'utf8') }))
          .map(({ slug, source }) => ({ slug, area: source.match(/^area: (\S+)/m)![1], group: area.groups.findIndex((group) => group.id === source.match(/^group: (\S+)/m)?.[1]), level: Number(source.match(/^level: (\d+)/m)![1]), order: Number(source.match(/^order: (\d+)/m)![1]) }))
          .filter((lesson) => lesson.area === area.id)
          .sort((a, b) => a.group - b.group || Number(a.level > 0) - Number(b.level > 0) || a.order - b.order);
        assert.equal(new Set(expected.map((lesson) => lesson.order)).size, expected.length, `${area.id}: repeated order`);
        assert.deepEqual(found, expected.map((lesson) => lesson.slug), area.id);
      }
    });

    test('prints the text the exercises ask about', () => {
      const html = read('aulas/interpretacao-de-texto/index.html');
      assert.equal(html.match(/<p class="passage-title"/g)?.length, 2, 'passage in the quiz and in the worksheet');
      assert.match(html, /class="worksheet"[\s\S]*Um banco na praça[\s\S]*class="worksheet-key"/);
    });

    test('lessons have one breadcrumb trail and structured data', () => {
      for (const slug of lessons) {
        const html = read(`aulas/${slug}/index.html`);
        const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
        assert.deepEqual(data.map((block) => block['@type']), ['BreadcrumbList', 'LearningResource'], slug);
        assert.ok(data[0].itemListElement.every((item: { item: string }) => item.item.startsWith('https://')), `${slug}: breadcrumb urls`);
      }
    });
  });
}
