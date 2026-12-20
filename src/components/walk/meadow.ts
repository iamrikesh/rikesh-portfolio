import * as T from 'three';

export function meadow(scene:T.Scene,sun:T.DirectionalLight,dusk:boolean){
 let seed=1932;
 const random=()=> (seed=seed*16807%2147483647)/2147483647;
 const sky=scene.background as T.Color,fog=scene.fog as T.Fog;
 const ambient=scene.children.find(o=>o instanceof T.HemisphereLight) as T.HemisphereLight;
 const windows=scene.children.filter(o=>o instanceof T.PointLight) as T.PointLight[];
 const lit=new T.MeshBasicMaterial({color:0xffde89});
 const bulb=new T.SphereGeometry(1,10,8);
 const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0);
 const materials=new Map<number,T.MeshLambertMaterial>();
 function part(parent:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,d:number,geo:T.BufferGeometry=cube){
  if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color,flatShading:true}));
  const m=new T.Mesh(geo,materials.get(color)!);
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 // Flower clumps and pasture grasses share two draw calls.
 const pieces=[new T.InstancedMesh(leaf,new T.MeshLambertMaterial(),14000),new T.InstancedMesh(cube,new T.MeshLambertMaterial(),14000)];
 const dummy=new T.Object3D(),paint=new T.Color();
 pieces.forEach(m=>{m.count=0;scene.add(m)});
 function place(k:number,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
  const m=pieces[k];dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=random()*6.28;dummy.updateMatrix();
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,paint.setHex(color));
 }
 for(let i=0;i<2300;i++){
  const x=random()*77-38,z=random()*47-17;
  if((z>4.1&&z<7.8)||(z>17.75&&z<22.35)|| (z<1.4&&Math.abs(x)<31) || (z>7&&z<17.6&&x<9&&x>-32)|| (Math.abs(x)<2&&z>16))continue;
  const color=[0xffe6ab,0xff9560,0xffce31,0xe77793,0xb096ff][i%5];
  for(let j=0;j<4;j++){
   const xx=x+random()*.8,zz=z+random()*.7,h=.08+random()*.23;
   place(1,j%2?0x4e833c:0x6a9c43,xx,h/2,zz,.035,h,.04);
   if(j<2&&i%3===0){
    place(0,color,xx,h,zz,.103,.068,.103);
    place(0,0xffdb52,xx,h+.05,zz,.044,.038,.044)
   }else place(0,0x5f993e,xx,h*.65,zz,.085,h*.32,.038);
  }
 }
 for(let i=0;i<72;i++){
 const x=random()*78-39,z=i%2?24.8+random()*6:-17-random()*6;
 if(Math.abs(x+9)<5||Math.abs(x)<2)continue;
 for(let j=0;j<5;j++)place(0,j%2?0x397748:0x589049,x+random()*1.6,.26+random()*.4,z+random(),.86,.94,.88)
 }
 for(const x of [-31,-18,-10,10,18,31]){
  part(scene,0x3e3532,x,1.27,4.12,.09,2.54,.09);
  part(scene,0x304048,x,2.84,4.12,.42,.09,.42);
  const lamp=new T.Mesh(cube,lit);lamp.position.set(x,2.63,4.12);lamp.scale.set(.25,.37,.25);scene.add(lamp);
 }
 const lamps=[-18,0,18].map(x=>{const light=new T.PointLight(0xffb354,0,10,1.7);light.position.set(x,3.6,5);scene.add(light);return light});
 const stars=new T.Group();scene.add(stars);
 const starsMesh=new T.InstancedMesh(bulb,new T.MeshBasicMaterial({fog:false,color:0xeaf6ff}),620);
 for(let i=0;i<620;i++){
 const angle=random()*6.28,elev=random()*1.5;
 dummy.position.set(Math.sin(angle)*Math.cos(elev)*115,Math.sin(elev)*115,Math.cos(angle)*Math.cos(elev)*115);
 dummy.scale.setScalar(.04+random()*.12);dummy.updateMatrix();starsMesh.setMatrixAt(i,dummy.matrix)
 }
 stars.add(starsMesh);
 const moon=new T.Mesh(bulb,new T.MeshBasicMaterial({color:0xfff3c9,fog:false}));moon.position.set(34,43,-83);moon.scale.setScalar(5);stars.add(moon);
 const fireflies=new T.InstancedMesh(leaf,lit,100);scene.add(fireflies);fireflies.frustumCulled=false;
 const clouds=new T.Group();scene.add(clouds);
 for(let i=0;i<14;i++){
   const a=i*2.4;
   for(let j=-2;j<=2;j++)part(clouds,0xfff7e7,Math.cos(a)*54+j*3,23+i%4*4,Math.sin(a)*53,5,2.9-Math.abs(j)*.7,3.5,leaf);
 }
 function animal(kind:'fox'|'hare'|'deer'){
  const group=new T.Group();scene.add(group);
  const fox=kind==='fox',deer=kind==='deer',fur=fox?0xc95720:deer?0xa96535:0xc4ac94;
  group.scale.setScalar(deer?1.28:fox?.81:.46);
  const legs:T.Mesh[]=[];
  const h=deer?.82:.46;
  part(group,fur,0,h,0,.42,.45,.85);
  part(group,0xf5e1be,0,h-.12,.32,.4,.26,.22);
  if(deer)part(group,fur,0,h+.22,.35,.26,.61,.24).rotation.x=.34;
  const head=new T.Group();group.add(head);head.position.set(0,h+(deer?.6:.23),.44);
  part(head,fur,0,0,0,.43,.38,.43);
  part(head,0xf1ddbb,0,-.08,.24,.28,.16,.19);
  part(head,0x291e21,0,-.04,.35,.13,.09,.06);
  for(const side of [-1,1]){
   part(head,0x171c20,side*.145,.037,.22,.053,.065,.033);
   part(head,fur,side*.135,.23,0,.11,fox||deer?.2:.49,.11).rotation.z=-side*.2;
   if(deer){
    part(head,0x4c3325,side*.14,.43,-.12,.046,.56,.046).rotation.z=-side*.31;
    part(head,0x4c3325,side*.25,.52,-.12,.042,.22,.042).rotation.z=-side*.97;
    for(let n=0;n<4;n++)part(group,0xffdfa1,side*.214,h+.08,n*.16-.3,.01,.053,.07);
   }
   for(const end of [-1,1])legs.push(part(group,fur,side*.14,h*.48,end*.29,.104,h,.12));
  }
  const tail=part(group,fox?fur:0xfff6de,0,h+.084,-.49,.19,.19,fox?.62:.22);
  if(fox)part(group,0xffe7c4,0,h+.1,-.83,.18,.18,.16);
  return (x:number,z:number,angle:number,t:number,running:boolean)=>{
    const pace=running?13:4;
    group.position.set(x,Math.abs(Math.sin(t*pace))*(running?.17:.037),z);group.rotation.y=angle;
    legs.forEach((leg,j)=>leg.rotation.x=(j===1||j===2?1:-1)*Math.sin(t*pace)*(running?.99:.32));
    tail.rotation.y=.16*Math.sin(t*5);
    head.rotation.x=deer?.28+.34*Math.sin(t*1.3):.09*Math.sin(t*pace);
  }
 }
 const deer=[animal('deer'),animal('deer')],fox=animal('fox'),hare=animal('hare');
 // The fox stalks the hare, gives chase and loses it at the wildflower bank.
 const path=(a:number)=>[25.1+6.1*Math.sin(a),12.5+3.65*Math.cos(a),Math.atan2(6.1*Math.cos(a),-3.65*Math.sin(a))];
 let night=dusk;
 function lighting(value:boolean){
 night=value;
 sky.setHex(night?0x101933:0xa8d5ed);fog.color.copy(sky);
 sun.color.setHex(night?0x9fbcff:0xffead0);sun.intensity=night?.67:2.22;
 ambient.color.setHex(night?0x8596e2:0xfff6ed);ambient.groundColor.setHex(night?0x8c7180:0xffdcc7);ambient.intensity=night?.85:1.73;
 windows.forEach(l=>l.intensity=night?43:17);lamps.forEach(l=>l.intensity=night?26:0);
 stars.visible=fireflies.visible=night;clouds.visible=!night;
 }
 lighting(dusk);
 return {lighting,update(t:number,height:number){const h=Math.min(40,height);
  fog.near=28+h;fog.far=110+h;
  clouds.rotation.y=t*.006;
  if(night)for(let i=0;i<100;i++){
    dummy.position.set(31*Math.sin(i*73)+Math.sin(t+i),.72+.48*Math.sin(i*54+t),16.9+Math.sin(i*17+t*.3));
    dummy.scale.setScalar(.024+.014*Math.sin(t*2+i));dummy.updateMatrix();fireflies.setMatrixAt(i,dummy.matrix)
  }
  if(night)fireflies.instanceMatrix.needsUpdate=true;
  deer.forEach((move,i)=>{const a=t*.25+i*1.3;move(-20-i*6+3*Math.sin(a),23.72+Math.cos(a),Math.atan2(3*Math.cos(a),-Math.sin(a)),t+i,false)});
  const phase=t*.33,run=(1+Math.sin(phase))*.5,angle=phase-.78*Math.cos(phase);
  const [x,z,a]=path(angle);hare(x,z,a,t,run>.52);
  const [fx,fz,fa]=path(angle-.96+.7*run);fox(fx,fz,fa,t,run>.52)
 }};
}
