import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse, walkSync } from 'ultrahtml';
import { abschnitte } from '../src/abschnitte';

test('Überschriften verlinken das richtige Kapitel, bestehende Artikellinks bleiben intakt', () => {
  const html = abschnitte('<section id="lärm"><h2>Schall</h2><h3>Schall</h3><h3><a href="/mehr/">Mehr</a></h3></section>');
  const links: string[] = [];
  walkSync(parse(html), n => { if (n.name === 'a') links.push(n.attributes.href); });
  expect(links).toEqual(['#l%C3%A4rm', '#schall', '/mehr/']);
});

test('Reine Screenreader-Überschriften erzeugen weder unsichtbare Links noch Feedbackschalter', () => {
  const html = abschnitte('<h2 class="map-title visually-hidden">Karte</h2><h2>Karte</h2>');
  const targets: string[] = [];
  const links: string[] = [];
  walkSync(parse(html), n => {
    if (n.attributes?.['data-abschnitt']) targets.push(n.attributes['data-abschnitt']);
    if (n.name === 'a') links.push(n.attributes.href);
  });
  expect(targets).toEqual(['karte']);
  expect(links).toEqual(['#karte']);
});

test('FAQ-Titel sind Direktlinks, aber keine zweiten Bedienelemente im Aufklappschalter', () => {
  const html = readFileSync('dist/faq/index.html', 'utf8');
  const targets = new Set<string>();
  const nested: string[] = [];
  walkSync(parse(html), n => {
    if (n.name !== 'a') return;
    for (let p = n.parent; p; p = p.parent) {
      if (p.name === 'summary') nested.push(n.attributes.href);
      if (p.attributes?.class === 'faq-question') targets.add(n.attributes.href);
    }
  });
  expect(targets.has('#importe')).toBe(true);
  expect(nested).toEqual([]);
});

test('Teilbare Ziele sind eindeutig und das Rückmeldungsverzeichnis kennt die alten Kapitel- und FAQ-Links', () => {
  const index = JSON.parse(readFileSync('dist/abschnitte.json','utf8')) as Record<string,string[]>;
  expect(index['/']).toContain('stromkosten');
  expect(index['/faq/']).toContain('importe');
  expect(index['/dokumentation/faktencheck-schulte-vortrag-nottuln.html']).toContain('claim5');
  for (const [path, targets] of Object.entries(index)) {
    const html = readFileSync('dist'+path+(path.endsWith('/')?'index.html':''),'utf8');
    const ids:string[] = [];
    walkSync(parse(html), n => { if (n.attributes?.id) ids.push(n.attributes.id); });
    expect(new Set(targets).size, path).toBe(targets.length);
    expect(targets.filter(id => ids.filter(x => x===id).length !== 1),path).toEqual([]);
  }
});
