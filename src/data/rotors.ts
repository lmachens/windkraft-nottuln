// ENERCON technical data, August 2025, pp. 2 and 4 respectively. Selected hub heights only.
export const rotors = [
  {model:'E-138 EP3 E3', diameter:138.25, hub:160},
  {model:'E-175 EP5 E2', diameter:175, hub:112},
  {model:'E-175 EP5 E2', diameter:175, hub:162},
  {model:'E-175 EP5 E2', diameter:175, hub:175},
].map(r => ({...r, top:r.hub + r.diameter/2, bottom:r.hub - r.diameter/2}));
