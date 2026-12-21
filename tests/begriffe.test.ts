import { test, expect } from 'bun:test';
import { findTerms } from '../src/data/begriffe';

test('unit labels and abbreviations stay intact, even next to punctuation and other words', () => {
  const text = 'Im BImSchG, nicht im BauGB: 40 dB(A). 6 MW sind keine 6 MWh. EEG-Förderung, kein EEGX.';
  const hits = [...findTerms(text)];
  expect(hits.map(hit => text.slice(hit.start, hit.end))).toEqual(['BImSchG','BauGB','dB(A)','MW','MWh','EEG']);
  expect(new Set(hits.map(hit => hit.id)).size).toBe(hits.length);
});

test('do not turn pieces of names or normal words into technical terms', () => {
  expect([...findTerms('EEGmbH, LAIn, FNPÄnderung, Korrektur, Schwelle, Windrad')]).toEqual([]);
});
