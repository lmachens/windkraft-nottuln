import { test,expect } from 'bun:test';
import { rotors } from '../src/data/rotors';

// A model suffix is not necessarily the exact rotor diameter. Never round before subtraction.
test('blade limits use half the data-sheet diameter at the chosen hub height',()=>{
  const small=rotors.find(r=>r.model==='E-138 EP3 E3' && r.hub===160);
  expect(small?.top).toBe(229.125);
  expect(small?.bottom).toBe(90.875);
  const low=rotors.find(r=>r.model==='E-175 EP5 E2' && r.hub===112);
  const high=rotors.find(r=>r.model==='E-175 EP5 E2' && r.hub===175);
  expect([low?.bottom,low?.top]).toEqual([24.5,199.5]);
  expect([high?.bottom,high?.top]).toEqual([87.5,262.5]);
});
