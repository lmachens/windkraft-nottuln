// Values as published, not raw measurements. For the two accounts 1 million kWh = 1 GWh.
const number = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 1});
export const fmt = (n: number) => number.format(n);
export const accounts = [
  { source: 'WN-Grafik', generation: 934.9, demand: 758.9 },
  { source: 'Zahlenspiegel des Kreises', generation: 1202, demand: 1628 },
].map(a => ({...a, share: fmt(100 * a.generation / a.demand) + ' %'}));
export const maximum = Math.max(...accounts.flatMap(a => [a.generation, a.demand]));
export const climate = { prior: 27019, wind: 76000, solar: 2000 };
export const planned = climate.wind + climate.solar;
export const total = climate.prior + planned;
export const budget = { revenue: 40, rent: 8, target: 20 };
export const scenarios = [7, 8].map(build => {
  const afterBuild = budget.revenue - build;
  const afterRent = afterBuild - budget.rent;
  return { build, afterBuild, afterRent, left: afterRent - budget.target };
});
const example = scenarios[1];
export const allocation = [
  { label: 'Bau', amount: example.build, tip: 'Oberes Ende der im Beitrag genannten Spanne von 7 bis 8 Millionen.' },
  { label: 'Miete', amount: budget.rent, tip: 'Angenommene Miete für 20 Jahre.' },
  { label: 'Gewinnziel', amount: budget.target, tip: 'Der Beitrag nennt mindestens 20 Millionen vor Zinsen und Steuern.' },
  { label: 'Rest', amount: example.left, tip: 'Dieser Betrag bliebe für den Betrieb. Was er tatsächlich kostet, ist offen.' },
];
// One value per hour, in MWh. Illustrative only, not a local generation profile.
export const hours = [2,8,7,3].map(supply => ({supply, demand:4}));
export const generated = hours.reduce((sum,h) => sum + h.supply,0);
export const needed = hours.reduce((sum,h) => sum + h.demand,0);
export const shortage = hours.reduce((sum,h) => sum + Math.max(0,h.demand-h.supply),0);

// Hypothetical two-municipality example, not the operator's tax assessment.
export function taxAt(rateB: number) {
  const taxA = 900 * 400 / 100;
  const taxB = 100 * rateB / 100;
  return { rateB, taxA, taxB, shareA: fmt(100*taxA/(taxA+taxB))+' %' };
}
export const taxCases = [400, 500].map(taxAt);
export const energySteps = [10,20,30,40].map(db => ({db, factor: fmt(10 ** (db/10))}));
export const graphics = {
  gewerbesteuer: {
    title: 'Wohin fließt die Steuer?', height: 438,
    subtitle: 'Gewerbesteuer · fiktiv, keine Daten für Stockum',
    conclusion: ['90 % des Messbetrags sind nicht immer', '90 % der gezahlten Gewerbesteuer.'],
    credits: ['Beispiel mit zwei Gemeinden, frei gewählte Werte.', 'GewStG §§ 16, 28, 29 Abs. 1 Nr. 2 und 33'],
    columns: ['Hebesatz B','Steuer A','Steuer B','Anteil A'],
    rows: taxCases.map(c => [c.rateB+' %',fmt(c.taxA)+' €',fmt(c.taxB)+' €',c.shareA]),
  },
  autofahrt: {
    title: '3½ Stunden wie 27 Jahre?', height: 459,
    subtitle: 'Infraschall bei Autofahrt und Windrad',
    conclusion: ['Verglichen wird die Schallenergie. Die', 'Rechnung sagt nichts über Erkrankungen.'],
    credits: ['Stefan Holzheu, BayCEER: Turbodiesel und', 'Harsdorf (Altenreuth) · gerundetes Beispiel'],
    columns: ['Pegeldifferenz', 'Energiefaktor bei gleicher Dauer'],
    rows: energySteps.map(s => [s.db+' dB',s.factor]),
  },
  autarkie: {
    title: 'Ein Kreis, zwei Stromquoten', height: 410,
    subtitle: 'Kreis Coesfeld · Strom im Jahr 2023',
    conclusion: ['Die höhere Erzeugung ergibt die niedrigere', 'Quote, weil der Verbrauch hier größer ist.'],
    credits: ['WN, 18.10.2025, Grafik für 2023 · Kreis Coesfeld,', 'Zahlenspiegel 2026/27, S. 17. Abgrenzung offen.'],
    columns: ['2023', 'WN-Grafik', 'Kreis'],
    rows: [['Ökostrom', ...accounts.map(a => fmt(a.generation)+' GWh')], ['Verbrauch', ...accounts.map(a => fmt(a.demand)+' GWh')], ['Quote', ...accounts.map(a => a.share)]],
  },
  einsparungen: {
    title: 'Was war in Nottuln geplant?', height: 337,
    subtitle: 'Vermiedene Emissionen · Rechnung von 2024',
    conclusion: [`Rund ${Math.round(100*planned/total)} % der Summe waren eingeplant,`, 'keine bereits erreichte Emissionssenkung.'],
    credits: ['energielenker, Monitoring zur Klimastrategie', 'Nottuln, 21.08.2024, Folie 10 · eigene Rechnung'],
    columns: ['Bestandteil', 'Tonnen CO₂e'],
    rows: [['Für 2023 berechnet',fmt(climate.prior)],['Wind geplant',fmt(climate.wind)],['Solar geplant',fmt(climate.solar)],['Summe mit Planung',fmt(total)]],
  },
  gewinn: {
    title: '20 Mio. Gewinn je Windrad?', height: 380,
    subtitle: 'Beispiel mit 8 Mio. € Baukosten · 20 Jahre',
    conclusion: ['Wie viel der Betrieb tatsächlich kostet,', 'steht im Beitrag nicht. Der Gewinn ist offen.'],
    credits: ['Annahmen: „Money, Money“ und die Baumberge,', 'WN, 09.07.2025, S. 18 · keine Gewinnprognose'],
    columns: ['Millionen Euro', ...scenarios.map(s => `Bau: ${s.build}`)],
    rows: [['Einnahmen', ...scenarios.map(() => fmt(budget.revenue))], ['Nach Bau', ...scenarios.map(s => fmt(s.afterBuild))], ['Nach Miete', ...scenarios.map(s => fmt(s.afterRent))], ['Nach Gewinnziel', ...scenarios.map(s => fmt(s.left))]],
  },
  stunden: {
    title: '125 % und trotzdem Zukauf?', height: 442,
    subtitle: 'Fiktives Beispiel · keine Daten aus Coesfeld',
    conclusion: [`Insgesamt ${generated} MWh für ${needed} MWh Bedarf.`, `In Stunde 1 und 4 fehlen zusammen ${shortage} MWh.`],
    credits: ['Eigene Modellrechnung ohne Speicher oder', 'Netzverluste. Das Netz gleicht die Differenz aus.'],
    columns: ['Stunde', 'Erzeugt', 'Bedarf', 'Saldo'],
    rows: hours.map(({supply,demand},i) => [String(i+1),`${supply} MWh`,`${demand} MWh`,`${supply>demand?'+':''}${supply-demand} MWh`]),
  },
};
export type GraphicId = keyof typeof graphics;
export function hasGraphic(id: string): id is GraphicId {
  return Object.hasOwn(graphics, id);
}
