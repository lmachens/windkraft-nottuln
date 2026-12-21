// Two one-hour periods, 3 MW load and 6 MWh of generation in total. No storage.
export function exchange(first: number) {
  const supply = [first, 6 - first];
  const imported = supply.reduce((sum, mw) => sum + Math.max(0, 3 - mw), 0);
  const exported = supply.reduce((sum, mw) => sum + Math.max(0, mw - 3), 0);
  return { supply, imported, exported };
}

// Change relative to 500 m from an ideal point source, not a turbine forecast.
export function levelChange(distance: number) {
  return 20 * Math.log10(500 / distance);
}

// Local electricity in MWh; example consumption 100 MWh; factor in g CO₂e/kWh.
export function balance(local: number, factor: number) {
  return { net: local - 100, tonnes: 100 * factor / 1000 };
}
