// The hosting edge supplies coarse IP coordinates. Never log or return them.
export function GET(request:Request){
 const lat=request.headers.get('x-vercel-ip-latitude'),lon=request.headers.get('x-vercel-ip-longitude');
 let night:boolean|null=null;
 if(lat?.trim() && lon?.trim() && Math.abs(Number(lat))<=90 && Math.abs(Number(lon))<=180){
  // Approximate solar elevation, including the equation of time.
  const now=new Date(),rad=Math.PI/180;
  const days=(now.getTime()-Date.UTC(now.getUTCFullYear(),0,1))/86400000;
  const b=2*Math.PI*(days-80)/365;
  const correction=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b);
  const hour=((days%1)*360+Number(lon)+correction/4-180)*rad;
  const tilt=23.44*rad*Math.sin(b),latitude=Number(lat)*rad;
  night=Math.sin(latitude)*Math.sin(tilt)+Math.cos(latitude)*Math.cos(tilt)*Math.cos(hour)<Math.sin(-.83*rad);
 }
 return Response.json({night},{headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"}});
}
