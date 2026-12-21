import { expect, test } from 'bun:test';
import { hours, taxAt, allocation, budget } from '../src/data/grafiken';

test('a 125% balance includes hours of both importing and exporting without netting them', () => {
  const generated = hours.reduce((sum,h) => sum + h.supply, 0);
  const demand = hours.reduce((sum,h) => sum + h.demand, 0);
  expect(generated / demand).toBe(1.25);
  expect(hours.map(h => h.supply - h.demand)).toEqual([-2, 4, 3, -1]);
});

test('changing B across the equal-rate point does not change A’s bill', () => {
  expect([200,400,475,600].map(rate => taxAt(rate))).toEqual([
    {rateB:200,taxA:3600,taxB:200,shareA:'94,7 %'},
    {rateB:400,taxA:3600,taxB:400,shareA:'90 %'},
    {rateB:475,taxA:3600,taxB:475,shareA:'88,3 %'},
    {rateB:600,taxA:3600,taxB:600,shareA:'85,7 %'},
  ]);
});

test('the operating allowance is the residual, not an additional expense above revenue', () => {
  expect(allocation.map(a=>a.amount)).toEqual([8,8,20,4]);
  expect(allocation.reduce((sum,a)=>sum+a.amount,0)).toBe(budget.revenue);
});
