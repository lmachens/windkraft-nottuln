import { readFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { debatte } from '../../../data/debatte';
import { formatDate } from '../../../data/updates';

export function getStaticPaths() {
  return debatte.map(check => ({ params: {id: check.id}, props: {check} }));
}
// Astro bundles endpoints at a different depth. Resolve from the build root, not the chunk URL.
const display = readFile('node_modules/@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff');
const body = readFile('node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff');

export async function GET({ props: {check} }: {props: {check: typeof debatte[number]}}) {
  const line = (children: string, style: Record<string, string|number>) => ({type:'div',props:{style:{width:1020,...style},children}});
  const svg = await satori({type:'div',props:{
    style:{width:1200,height:630,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:'#103948',fontFamily:'Body',color:'white'},
    children:[
      line(`Windkraft Nottuln · Faktencheck vom ${formatDate(check.reviewed)}`,{position:'absolute',top:48,left:90,fontSize:31,color:'#a2e3d8'}),
      line(check.question.replaceAll('CO₂','CO2'),{fontFamily:'Display',fontSize:check.question.length>58?60:65,lineHeight:1.09,marginBottom:26}),
      line(check.finding+'.',{fontSize:40,lineHeight:1.15,color:'#f3cb61'}),
      line(check.medium+' · windkraft-nottuln.de',{position:'absolute',top:520,left:90,fontSize:28,color:'#d4e8ed',borderTop:'2px solid #528087',paddingTop:16}),
    ],
  }}, {width:1200,height:630,fonts:[
    {name:'Display',data:await display,weight:400}, {name:'Body',data:await body,weight:600},
  ]});
  const png = new Resvg(svg).render().asPng();
  return new Response(png, {headers:{'Content-Type':'image/png'}});
}
