import data from './zensus-stockum.json';

// Nur Aggregate. Die Gesamtspalte wird unabhängig von den Baujahresklassen veröffentlicht.
export const zensus = data;
export const radien = ['1000', '2000'] as const;
export const punkte = Object.keys(data.punkte) as (keyof typeof data.punkte)[];
