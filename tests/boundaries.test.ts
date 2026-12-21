import { expect,test } from 'bun:test';
import { nearestEdge } from '../src/data/boundaries';

// A long edge can run past a turbine even if both vertices are outside the display radius.
const ring = [[7.3,51.93],[7.4,51.93],[7.4,52],[7.3,52],[7.3,51.93]];
const features = [{geometry:{type:'Polygon',coordinates:[ring]}}];
test('measures to the segment, not the nearest vertex or infinite line',()=>{
  const result = nearestEdge([51.92,7.35],features)!;
  expect(result.point).toEqual([51.93,7.35]);
  expect(result.dist).toBeCloseTo(1112,0);
  expect(nearestEdge([51.92,7.29],features)!.point).toEqual([51.93,7.3]);
});
test('considers holes and all polygons, also for points inside a protected area',()=>{
  const hole = [[7.34,51.96],[7.35,51.96],[7.35,51.97],[7.34,51.96]];
  const multi = [{geometry:{type:'MultiPolygon',coordinates:[[[[7,52],[7,52],[7,53],[7,52]]],[ring,hole]]}}];
  expect(nearestEdge([51.959,7.345],multi)!.dist).toBeCloseTo(111.2,0);
  expect(nearestEdge([51.96,7.345],multi)!.dist).toBe(0);
  expect(nearestEdge([51.96,7.345],[])).toBeNull();
});
