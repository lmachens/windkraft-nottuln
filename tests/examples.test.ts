import { expect, test } from 'bun:test';
import { exchange, levelChange, balance } from '../src/data/examples';

test('equal totals can still require imports and exports in different hours', () => {
  expect(exchange(6)).toEqual({supply:[6,0], imported:3, exported:3});
  expect(exchange(1.5)).toEqual({supply:[1.5,4.5], imported:1.5, exported:1.5});
  expect(exchange(3)).toEqual({supply:[3,3], imported:0, exported:0});
});
test('free field differences use pressure levels and the right direction', () => {
  expect(levelChange(250)).toBeCloseTo(6.02,2);
  expect(levelChange(500)).toBe(0);
  expect(levelChange(1000)).toBeCloseTo(-6.02,2);
});
test('local generation changes the electricity balance, not the fixed-factor consumption term', () => {
  expect(balance(0,400)).toEqual({net:-100,tonnes:40});
  expect(balance(150,400)).toEqual({net:50,tonnes:40});
  expect(balance(150,200)).toEqual({net:50,tonnes:20});
});
