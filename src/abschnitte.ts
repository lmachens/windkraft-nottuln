import { parse, walkSync, type ElementNode } from 'ultrahtml';

// Nur Attribute ergänzen. Ein erneutes Serialisieren würde u.a. SVG und Skripte verändern.
export function abschnitte(html: string) {
  const tree = parse(html);
  const ids = new Set<string>();
  const used = new Set<string>();
  const inserts: [number,string][] = [];
  walkSync(tree, n => { if (n.attributes?.id) ids.add(n.attributes.id); });
  walkSync(tree, n => {
    if (n.type !== 1) return;
    if (!/^h[2-6]$/.test(n.name) || n.attributes.class?.split(/\s+/).includes('visually-hidden')) return;
    let target = n.attributes.id;
    for (let p = n.parent as ElementNode; p?.name; p = p.parent as ElementNode) {
      if (['nav','a','button','summary','template','dialog'].includes(p.name)) return;
      if (p.name === 'section' && n.name === 'h2') target ||= p.attributes.id;
      if (p === n.parent && /\b(claim-card|definition|law-item|faq-item)\b/.test(p.attributes.class)) target ||= p.attributes.id;
    }
    let extra = '';
    if (!target || used.has(target)) {
      const label = html.slice(n.loc[0].end,n.loc[1].start).replace(/<[^>]*>|&\w+;/g,'');
      const base = label.toLowerCase().replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss')
        .replace(/[^a-z0-9]+/g,'-').slice(0,84).replace(/^-|-$/g,'') || 'abschnitt';
      target = base;
      for (let i=2; ids.has(target); i++) target = `${base}-${i}`;
      ids.add(target);
      extra = ` id="${target}"`;
    }
    // Karten und Journalüberschriften haben bereits einen eigenen Link.
    if (!n.children.some(child => child.name === 'a')) {
      inserts.push([n.loc[0].end, `<a class="titel-link" href="#${encodeURIComponent(target)}">`]);
      inserts.push([n.loc[1].start, '</a>']);
    }
    used.add(target);
    inserts.push([n.loc[0].start + 1 + n.name.length, `${extra} data-abschnitt="${target}"`]);
  });
  for (const [pos, attrs] of inserts.sort(([a],[b]) => b-a)) html = html.slice(0,pos) + attrs + html.slice(pos);
  return html;
}
