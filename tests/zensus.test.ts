import { expect, test } from 'bun:test';
import { zensus, punkte, radien } from '../src/data/zensusStockum';

test('Gesamtspalte und Baujahresklassen bleiben getrennt, ohne erfundene Restgruppe oder Altersgrenzen', () => {
  expect(punkte).toEqual(['A','B','C','D','E','F']);
  for (const r of radien) {
    const total = zensus.alle[r];
    const rows = punkte.map(k => zensus.punkte[k][r]);
    for (const s of [total, ...rows]) {
      expect(s).not.toHaveProperty('ohneAlter');
      expect(s).not.toHaveProperty('bis1948Max');
      expect(Object.values(s.gruppen).reduce((a,b) => a+b, 0)).toBe(s.klassensumme);
    }
    expect(total.gebaeude).toBeGreaterThanOrEqual(Math.max(...rows.map(s=>s.gebaeude)));
    expect(total.gebaeude).toBeLessThan(rows.reduce((a,s)=>a+s.gebaeude,0));
  }
});

test('Verschiebungsbeispiele schließen die Ausgangslage ein; Randzellen und größere Radien verkleinern die Auswahl nicht', () => {
  for (const k of punkte) {
    const pair = zensus.punkte[k];
    expect(pair['1000'].gebaeude).toBeLessThanOrEqual(pair['2000'].gebaeude);
    for (const r of radien) {
      const s = pair[r];
      expect(s.verschiebung200m.gebaeudeMin).toBeLessThanOrEqual(s.gebaeude);
      expect(s.verschiebung200m.gebaeudeMax).toBeGreaterThanOrEqual(s.gebaeude);
      expect(s.zellenBeruehrenKreis.gebaeude).toBeGreaterThanOrEqual(s.gebaeude);
    }
  }
});

test('keine Zellkennungen und keine Rasterkoordinaten in den veröffentlichten Daten', () => {
  expect(JSON.stringify(zensus)).not.toMatch(/CRS3035|x_mp|y_mp|\b\d{7}\b/);
});
