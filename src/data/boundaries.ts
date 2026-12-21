// Local tangent plane at the turbine. The map only labels approximate distances up to 3 km.
type Shape = {geometry:{type:string; coordinates:unknown}};
export function nearestEdge([lat,lon]:number[], features:Shape[]) {
  const scale = 6371000 * Math.PI / 180;
  const east = scale * Math.cos(lat * Math.PI / 180);
  let best = Infinity;
  let point:number[] = [];
  for (const {geometry} of features) {
    const rings = geometry.type==='MultiPolygon' ? (geometry.coordinates as number[][][][]).flat() : geometry.coordinates as number[][][];
    for (const ring of rings) for (let i=1;i<ring.length;i++) {
      const [x0,y0]=ring[i-1], [x1,y1]=ring[i];
      const x=(x0-lon)*east, y=(y0-lat)*scale;
      const dx=(x1-x0)*east, dy=(y1-y0)*scale;
      const len2=dx*dx+dy*dy;
      const t=len2 ? Math.min(1,Math.max(0,-(x*dx+y*dy)/len2)) : 0;
      const distance2=(x+t*dx)**2+(y+t*dy)**2;
      if(distance2<best) {
        best=distance2;
        point=[y0+t*(y1-y0),x0+t*(x1-x0)];
      }
    }
  }
  return Number.isFinite(best) ? {point, dist:Math.sqrt(best)} : null;
}
