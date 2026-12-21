// Hundredths of a cent. The single-decimal formatter for energy accounts loses precision here.
export const bid = { low: 647, mean: 683, high: 694, cap: 735 };
export const cents = (v: number) => (v / 100).toFixed(2).replace('.', ',');
export const dossierGraphics = {
  gruppen: {
    page: 'faktencheck-vahl-mainz-2026', height: 467,
    title: 'Windkraft und Herzkrankheiten', subtitle: 'Was zeigt das Mainzer Kongressposter?',
    conclusion: ['Mehr neue Diagnosen in der Wind-Gruppe.', 'Ob Infraschall die Ursache ist, bleibt offen.'],
    credits: ['Vahl und Dietz, DGIM 2026, Poster P-15-07', 'Kreis Paderborn, 2015 bis 2024 · Schema'],
    columns: ['Ebene', 'Was das Poster zeigt'],
    rows: [['Gemeinden','Windkraftausbau und neu erfasste Herzdiagnosen'], ['Einzelne Menschen','Keine individuellen Schallmessungen am Wohnort']],
  },
  gebote: {
    page: 'faktencheck-prof-schulte', height: 425,
    title: '7,35 Cent als Mindestpreis?', subtitle: 'Wind an Land · Gebotstermin Mai 2025',
    conclusion: ['7,35 Cent waren die Obergrenze für Gebote.', 'Ein Mindestpreis folgt daraus nicht.'],
    credits: ['Bundesnetzagentur, Ausschreibungsergebnisse', 'Mai 2025 · Mittel nach Gebotsmenge gewichtet'],
    columns: ['Gebotsrunde Mai 2025', 'ct/kWh'],
    rows: [['Niedrigstes Gebot mit Zuschlag', cents(bid.low)], ['Gewichtetes Mittel', cents(bid.mean)], ['Höchstes Gebot mit Zuschlag', cents(bid.high)], ['Zulässiger Höchstwert', cents(bid.cap)]],
  },
};
export type DossierGraphicId = keyof typeof dossierGraphics;
