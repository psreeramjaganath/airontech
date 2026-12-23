// Turns CelesTrak's list of active satellites (CSV) into the small file the website reads.
// Usage: node tools/satellites.mjs active.csv satellites.bin
// File: 2 float64 (reference time, date of the data, both ms), then 16 bytes per satellite, little-endian:
// float32 orbits per day; uint16 eccentricity, inclination, node, perigee, mean anomaly, epoch.
import {readFileSync,writeFileSync} from 'node:fs';
const [,,from,to]=process.argv,rows=readFileSync(from,'utf8').trim().split(/\r?\n/),H=rows.shift().split(',');
const c=n=>{const i=H.indexOf(n);if(i<0)throw Error('Missing column '+n);return i};
const C=['MEAN_MOTION','ECCENTRICITY','INCLINATION','RA_OF_ASC_NODE','ARG_OF_PERICENTER','MEAN_ANOMALY'].map(c),E=c('EPOCH');
const sats=rows.map(r=>{const f=r.split(',');return{t:Date.parse(f[E]+'Z'),v:C.map(i=>+f[i])}}).filter(s=>s.t>0&&s.v.every(Number.isFinite)&&s.v[0]>0&&s.v[1]<1);
if(sats.length<5000)throw Error('Only '+sats.length+' satellites, so the list looks incomplete');
const newest=sats.reduce((m,s)=>Math.max(m,s.t),0),base=newest-30*864e5,b=new DataView(new ArrayBuffer(16+16*sats.length));
b.setFloat64(0,base,true);b.setFloat64(8,Math.min(newest,Date.now()),true);
sats.forEach(({t,v:[n,e,i,o,p,m]},k)=>{
  // an orbit older than 30 days is moved forward to the reference time
  const late=Math.max(0,(base-t)/864e5),a=x=>Math.round(((x%360+360)%360)/360*65535),q=16+16*k;m+=360*n*late;t=Math.max(t,base);
  b.setFloat32(q,n,true);[Math.round(e*65535),Math.round(i/180*65535),a(o),a(p),a(m),Math.round((t-base)/(30*864e5)*65535)].forEach((x,j)=>b.setUint16(q+4+2*j,x,true))});
writeFileSync(to,Buffer.from(b.buffer));console.log(sats.length,'satellites, newest',new Date(newest).toISOString());
