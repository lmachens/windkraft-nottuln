// Run with bun test after building. Exercise the delivered HTML, including MDX.
import { test, expect } from 'bun:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const origin = 'https://windkraft-nottuln.de';
const pages = new Map<string, { ids: Set<string>, links: URL[], main: number, canonical?: string }>();
for (const name of new Bun.Glob('**/*.html').scanSync({cwd:'dist'})) {
  const path = '/' + name.replaceAll('\\', '/').replace(/index\.html$/, '');
  const ids = new Set<string>();
  const links: URL[] = [];
  let main = 0, canonical: string | undefined;
  const parser = new HTMLRewriter()
    .on('main', {element(){main++}})
    .on('[id]', {element(el){ids.add(el.getAttribute('id')!)}})
    .on('link[rel=canonical]', {element(el){canonical = el.getAttribute('href')!}})
    .on('a[href]', {element(el){const url = new URL(el.getAttribute('href')!, origin + path); if (url.origin === origin) links.push(url)}});
  parser.transform(await Bun.file(join('dist',name)).text());
  pages.set(path, {ids,links,main,canonical});
}
// A page in the footer alone used to be unreachable from the desktop or mobile menu.
test('every topic linked in the footer is also reachable from the all-topics menu', async () => {
  const menu = new Set<string>();
  const topics = new Set<string>();
  const parser = new HTMLRewriter()
    .on('header nav[aria-label="Alle Themen"] a[href]', { element(el){ menu.add(el.getAttribute('href')!); } })
    .on('footer a[href^="/"]', { element(el){ topics.add(el.getAttribute('href')!); } });
  parser.transform(await Bun.file('dist/index.html').text());
  expect(topics.has('/anlagen/')).toBe(true);
  expect([...topics].filter(href => href !== '/' && !menu.has(href))).toEqual([]);
});

// A surviving fragment can still point at an unrelated topic (formerly bird cameras).
test('the legacy technology bookmark leads to general turbine technology', async () => {
  const destinations: string[] = [];
  const parser = new HTMLRewriter().on('#technik a[href], a#technik[href]', {
    element(el){ destinations.push(new URL(el.getAttribute('href')!, origin).pathname); }
  });
  parser.transform(await Bun.file('dist/index.html').text());
  expect(destinations).toContain('/technik/');
});

// A new journal edition must not silently re-date old corrections.
test('journal preserves individual editorial dates and stable links across editions', async () => {
  const dates = new Map<string,string>();
  let id = '';
  const parser = new HTMLRewriter()
    .on('section[data-kind]', {element(el){
      id = el.getAttribute('id')!;
      expect(id).toBeTruthy();
      expect(dates.has(id)).toBe(false);
      dates.set(id, '');
    }})
    .on('section[data-kind] time[datetime]', {element(el){ dates.set(id, el.getAttribute('datetime')!); }});
  parser.transform(await Bun.file('dist/neu/index.html').text());
  expect(dates.get('steuern')).toBe('2026-12-16');
  expect(dates.get('stockum')).toBe('2026-12-17');
  const order = [...dates.values()];
  expect(order.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d))).toBe(true);
  expect(order).toEqual([...order].sort().reverse());
});

// Independent scaling per source would hide the different denominators.
test('the two 2023 electricity accounts use one scale and preserve the source order', async () => {
  const widths: number[] = [];
  new HTMLRewriter().on('#grafik svg rect[data-gwh]', {element(el) {
    widths.push(Number(el.getAttribute('width')));
  }}).transform(await Bun.file('dist/faktenchecks/autarkie/index.html').text());
  expect(widths.length).toBe(4);
  expect(widths[3]).toBeGreaterThan(0);
  // WN: production, demand. District: production, demand. All relative to 1,628 GWh.
  for (const [i, share] of [0.5743, 0.4662, 0.7383, 1].entries()) {
    expect(widths[i] / widths[3]).toBeCloseTo(share, 3);
  }
});

// Rounding before plotting would move the mean relative to the winning bids.
test('the May auction range and limit share one scale', async () => {
  const coordinates = async (slug: string, selector: string, attr: string) => {
    const values: number[] = [];
    new HTMLRewriter().on(selector, {element(el) { values.push(Number(el.getAttribute(attr))); }})
      .transform(await Bun.file(`dist/dokumentation/faktencheck-${slug}.html`).text());
    return values;
  };
  const [low, mean, high, cap] = await coordinates('prof-schulte', '#gebote [data-bid]', 'x1');
  expect((mean-low) / (high-low)).toBeCloseTo((6.83-6.47) / (6.94-6.47), 4);
  expect((high-low) / (cap-low)).toBeCloseTo((6.94-6.47) / (7.35-6.47), 4);
});

// The 90% allocation must not be copied into the tax share when the rates differ.
test('changing only the second municipal rate changes the tax share but not the allocation', async () => {
  const { taxCases } = await import('../src/data/grafiken');
  expect(taxCases.map(c => [c.rateB, c.taxA, c.taxB, c.shareA])).toEqual([
    [400, 3600, 400, '90 %'], [500, 3600, 500, '87,8 %'],
  ]);
});

// Repeated turbine names must still resolve to the right park and dataset.
test('every map location has one matching table row and a distinct selectable target', async () => {
  const rows:string[] = [], targets:string[] = [];
  const html = await Bun.file('dist/anlagen/index.html').text();
  new HTMLRewriter()
    .on('tr[id^="einheit-"]',{element(el){ rows.push(el.getAttribute('id')!); }})
    .on('#standort option[value^="einheit-"]',{element(el){ targets.push(el.getAttribute('value')!); }})
    .transform(html);
  const data = JSON.parse(html.match(/<script[^>]+id="anlagen-data"[^>]*>(.*?)<\/script>/s)![1]);
  const ids = [...data.anlagen,...data.stockum].map(a => 'einheit-'+a.id).sort();
  expect(new Set(ids).size).toBe(ids.length);
  expect(rows.sort()).toEqual(ids);
  expect(targets.sort()).toEqual(ids);
});

// Legacy cards can bypass ClaimCard, and a valid hash may still lead to the wrong result.
test('each numbered check links back to its own short answer and vice versa', async () => {
  const mismatches: string[] = [];
  for (const [path,page] of pages) {
    const claims = [...page.ids].filter(id => /^claim\d+$/.test(id));
    if (!claims.length) continue;
    const links = new Map<string,string[]>();
    let id = '';
    new HTMLRewriter().on('.claim-card[id], .briefs a[id]', {element(el){
      id = el.getAttribute('id')!;
      if (el.tagName === 'a') links.set(id,[el.getAttribute('href')!]);
      else links.set(id,[]);
    }}).on('.claim-card .back-to-brief', {element(el){links.get(id)?.push(el.getAttribute('href')!)}})
      .transform(await Bun.file(join('dist',path.slice(1))).text());
    for (const claim of claims) {
      if (links.get(claim)?.join() !== '#kurz-'+claim || links.get('kurz-'+claim)?.join() !== '#'+claim) mismatches.push(path+'#'+claim);
    }
  }
  expect(mismatches).toEqual([]);
});

// A redesign can bury local checks again even when every existing link resolves.
test('local claims go straight from the homepage to a distinct check with a source and a permalink', async () => {
  const targets: string[] = [];
  new HTMLRewriter().on('main .debate-list a[href]', {element(el) {
    targets.push(el.getAttribute('href')!);
  }}).transform(await Bun.file('dist/index.html').text());
  const checks = new Map<string,string[]>();
  let current = '';
  new HTMLRewriter().on('section[data-check]', {element(el){
    current = el.getAttribute('id')!;
    expect(checks.has(current)).toBe(false);
    checks.set(current, []);
  }}).on('section[data-check] a[href]', {element(el){checks.get(current)!.push(el.getAttribute('href')!)}})
    .transform(await Bun.file('dist/faktenchecks/index.html').text());
  expect(new Set(targets).size).toBeGreaterThan(1);
  const articles = new Set<string>();
  const images = new Set<string>();
  const titles = new Set<string>();
  for (const [id, links] of checks) {
    const path = `/faktenchecks/${id}/`;
    expect(links).toContain(path);
    expect(links.some(url => url.startsWith('https://') || url.endsWith('.pdf'))).toBe(true);
    const page = pages.get(path)!;
    expect(page.links.some(url => url.pathname === '/faktenchecks/' && url.hash === '#'+id)).toBe(true);
    expect(page.links.some(url => url.pathname === path && !url.hash)).toBe(true);
    articles.add(path);
    // A fragment never reaches a social crawler. It needs a unique URL, question and preview image.
    const meta = new Map<string,string>();
    new HTMLRewriter().on('meta[property]', {element(el){meta.set(el.getAttribute('property')!,el.getAttribute('content')!)}})
      .transform(await Bun.file(join('dist',path,'index.html')).text());
    expect(meta.get('og:url')).toBe(origin + path);
    expect(meta.get('og:description')).toBeTruthy();
    const image = new URL(meta.get('og:image')!);
    expect(image.origin).toBe(origin);
    expect(existsSync(join('dist',image.pathname))).toBe(true);
    images.add(image.pathname);
    expect(meta.get('og:title')).toBeTruthy();
    titles.add(meta.get('og:title')!);
  }
  expect(targets.filter(url => !articles.has(url))).toEqual([]);
  expect(images.size).toBe(checks.size);
  expect(titles.size).toBe(checks.size);
});

// In the first redesign the floating index disappeared while every in-text link still worked.
test('the facts index and long dossiers offer the same jumps in the side and compact menus', async () => {
  for (const [path,page] of pages) {
    if (path !== '/faktenchecks/' && !path.startsWith('/dokumentation/faktencheck-')) continue;
    const side: string[] = [], compact: string[] = [], required: string[] = [];
    new HTMLRewriter()
      .on('.side-nav a[href^="#"]',{element(el){side.push(el.getAttribute('href')!)}})
      .on('.chapters nav a[href^="#"]',{element(el){compact.push(el.getAttribute('href')!)}})
      .on('[data-check], .claim-card[id], .content h2[id]',{element(el){required.push('#'+el.getAttribute('id')!)}})
      .transform(await Bun.file(join('dist',path,path.endsWith('/')?'index.html':'')).text());
    expect(side.length).toBeGreaterThan(1);
    expect([...new Set(side)].sort()).toEqual(compact.sort());
    expect(required.filter(href => !side.includes(href))).toEqual([]);
    expect(page.ids.has('progressBar')).toBe(true);
  }
});

test('readers can reach every long fact check directly from the homepage', () => {
  const links = pages.get('/')!.links;
  const dossiers = [...pages.keys()].filter(path => path.startsWith('/dokumentation/faktencheck-'));
  expect(dossiers.length).toBeGreaterThan(0);
  expect(dossiers.filter(path => !links.some(url => url.pathname === path && !url.hash))).toEqual([]);
});

const sitemap = await Bun.file('dist/sitemap-0.xml').text();
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);

test('indexable URLs have one main landmark and a matching canonical', () => {
  expect(locations).toContain(origin + '/');
  expect(locations.filter(url => {
    const path = new URL(url).pathname;
    const page = pages.get(path) ?? pages.get(path+'/');
    return page?.main !== 1 || page.canonical !== url;
  })).toEqual([]);
});

test('internal links resolve including deep links to questions, sources and corrections', () => {
  const broken = new Set<string>();
  for (const [from,page] of pages) for (const {pathname,hash} of page.links) {
    const to = pages.get(pathname) ?? pages.get(pathname+'/');
    if (to ? hash && !to.ids.has(decodeURIComponent(hash.slice(1))) : !/\.[a-z0-9]+$/i.test(pathname) || !existsSync(join('dist',decodeURIComponent(pathname)))) {
      broken.add(`${from} -> ${pathname}${hash}`);
    }
  }
  expect([...broken]).toEqual([]);
});
