import * as T from "three";
export const rides=["Fly drone","Sunrise balloon","Lagoon balloon","River swing"];
export type Flight={id:number;view:string;height:number;landing:boolean};
const pads=[[8,4],[-17,4],[17,12.5],[-9,23.5]];
const clamp=T.MathUtils.clamp;
export function createSky(scene:T.Scene,camera:T.PerspectiveCamera,notify:(value:Flight|null)=>void){
 const cube=new T.BoxGeometry(),metal=0x233744,ivory=0xfff5dc,wood=0xa56235;
 function part(o:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,d:number,geo:T.BufferGeometry=cube,glow=false){
 const m=new T.Mesh(geo,glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,side:T.DoubleSide}));
 m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m;
 }
 const models=pads.map(([x,z])=>{const g=new T.Group();g.position.set(x,0,z);scene.add(g);return g});
 const [drone,west,east,swing]=models;
 part(scene,metal,8,.055,4,1.25,.09,1.25,new T.CylinderGeometry(1,1,1,32));
 part(scene,0xffba49,8,.104,4,1,1,1,new T.RingGeometry(.97,1.06,48),true).rotation.x=-Math.PI/2;
 part(scene,ivory,8,.11,4,.65,.01,.11);
 const rotors:T.Mesh[]=[];
 part(drone,ivory,0,.34,0,.53,.22,.75);
 part(drone,metal,0,.45,0,.42,.06,.54);
 part(drone,0x45f7df,0,.365,.38,.33,.045,.024,cube,true);
 for(let j=-1;j<=1;j++)part(drone,0xffb33e,0,.485,j*.1,.24,.01,.042);
 
 part(drone,metal,0,.23,-.34,.31,.23,.25);
 part(drone,0x55eefc,0,.24,-.48,.09,.09,.04,new T.SphereGeometry(),true);
 for(const s of [-1,1]){
 part(scene,ivory,8+s*.32,.11,4,.11,.01,.81);
 part(drone,metal,.24*s,.14,0,.045,.26,.58);
 part(drone,metal,0,.34,0,1.57,.09,.11).rotation.y=s*.7;
 for(const r of [-1,1]){
 const x=s*.58,z=r*.49;
 part(drone,metal,x,.4,z,.16,.18,.16,new T.CylinderGeometry(1,1,1,12));
 part(drone,r===1?0xff5335:0x47ffd2,x,.36,z,.18,.047,.18,cube,true);
 rotors.push(part(drone,metal,x,.51,z,.73,.025,.07));
 }}
 drone.position.y=.109;
 [west,east].forEach((g,i)=>{
 const palette=i?[0x04868c,0xffcf55,ivory,0x125979]:[0xf45c35,0xfab437,ivory,0xb93353];
 const profile=[[.62,3.4],[1,4.2],[2.22,5.8],[2.65,6.9],[2.62,7.8],[2.25,8.7],[1.45,9.35],[.45,9.58],[0,9.58]].map(([x,y])=>new T.Vector2(x,y));
 const arc=Math.PI/8;
 for(let j=0;j<16;j++)part(g,palette[j%4],0,0,0,1,1,1,new T.LatheGeometry(profile,4,j*arc,arc+.001));
 part(g,wood,0,.12,0,1.8,.23,1.8);
 for(const s of [-1,1]){
 part(g,wood,0,.6,s*.85,1.8,.86,.11);
 part(g,wood,s*.85,.6,0,.11,.86,1.8);
 part(g,0xffba52,0,1,s*.85,1.8,.1,.1);
 part(g,0xffba52,s*.85,1,0,.1,.1,1.8);
 for(const r of [-1,1]){
 part(g,metal,s*.7,2,r*.7,.05,2.86,.05);

 }}
 part(g,metal,0,2.85,0,1.56,.1,1.56);
 part(g,0xffb032,0,3.22,0,.38,.85,.38,new T.ConeGeometry(),true);
 });
 // Elevated timber lookout with a suspended bench facing the valley.
 for(const s of [-1,1]){
 part(swing,wood,s*1.8,5.6,0,.24,11.2,.24);
 part(swing,0xffdb70,s*1.8,11.5,0,.35,.44,.35,cube,true);
 }
 part(swing,wood,0,11.1,0,4.3,.25,.28);
 part(swing,wood,0,5.65,.62,4.1,.23,1.6);
 for(let j=0;j<14;j++)part(swing,wood,1.3,j*.4+.18,.14,.85,.1,.24);
 part(swing,wood,.93,2.8,.14,.09,5.6,.09);
 const pivot=new T.Group();swing.add(pivot);pivot.position.y=11;
 for(const s of [-1,1])part(pivot,ivory,s*.78,-2.4,0,.05,4.8,.05);
 part(pivot,wood,0,-4.8,0,1.9,.16,.74);
 part(pivot,wood,0,-4.48,.33,1.84,.62,.1);
 const rider=new T.Group();pivot.add(rider);
 part(rider,0x0b827b,0,-4.35,0,.54,.8,.32);
 part(rider,0xcf875b,0,-3.74,0,.4,.43,.4);
 part(rider,metal,0,-3.56,.03,.46,.2,.46);
 for(const s of [-1,1]){
 part(rider,metal,.16*s,-4.62,-.32,.22,.21,.74);
 part(rider,metal,.16*s,-4.89,-.66,.21,.58,.19);
 part(rider,0x0b827b,.48*s,-4.18,0,.55,.17,.2).rotation.z=s*.34;
 }
 rider.visible=false;
 let id=-1,view=0,height=0,vx=0,vz=0,vy=0,manual=0,landing=false,launch=false,last="",phase=0,amplitude=0;
 function exit(){
 if(id<0)return;
 models[id].visible=true;
 models[id].position.set(pads[id][0],id===0?.109:0,pads[id][1]);
 models[id].rotation.set(0,0,0);
 pivot.rotation.x=0;rider.visible=false;id=-1;manual=0;notify(null)
 }
 function start(i:number){
 exit();id=i;view=height=vx=vz=vy=phase=0;amplitude=.48;launch=true;landing=false;last="";
 return pads[i]
 }
 function floor(x:number,z:number){
 if(z<1.8||Math.abs(x)>31||Math.abs(Math.abs(x)-13)<2.7||Math.hypot(x+9,z-23.5)<6||[west,east].some(b=>Math.hypot(x-b.position.x,z-b.position.z)<4))return 12;
 if(Math.hypot(x-8,z-4)<1.65)return 0;
 return 3.7
 }
 function update(dt:number,yaw:number,pitch:number,dx:number,dz:number,up:number){
 if(id<0)return;
 const obj=models[id],p=obj.position,fly=id===0,seat=id===3;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const damp=(a:number,b:number)=>T.MathUtils.damp(a,b,7,dt);
 let label="";
 if(seat){
 amplitude=damp(amplitude,manual+dz>0?.96:manual+dz<0?.08:.53);
 phase+=dt*1.37;pivot.rotation.x=amplitude*Math.sin(phase);
 rider.visible=view===1;
 const pos=pivot.localToWorld(new T.Vector3(0,-3.64,-.14));
 height=pos.y;
 if(view===0){camera.position.copy(pos);camera.rotation.set(pitch,yaw,0,"YXZ");label="Seat"}
 else{camera.position.set(-9+8*c,8+pitch*5,23+8*s);camera.lookAt(pos);label="Side"}
 }else{
 const vertical=clamp(manual+up,-1,1);
 if(vertical)launch=false;
 const target=fly?17:16;
 if(height>=target-.2)launch=false;
 const distance=Math.hypot(p.x-8,p.z-4);
 const returning=fly&&landing&&distance>.08;
 let climb=launch?clamp((target-height)*2,0,1):vertical;
 if(landing)climb=returning?clamp((13-height)*2,0,1):-1;
 vy=damp(vy,climb*(fly?6:3.8));
 height=clamp(height+vy*dt,fly?floor(p.x,p.z):0,fly?45:36);
 if(fly){
 if(landing&&!returning){p.x=8;p.z=4;vx=vz=0}
 const rate=9/Math.max(1,Math.hypot(dx,dz));
 const home=height>=12?Math.min(10/Math.max(.01,distance),3):0;
 vx=damp(vx,landing?(8-p.x)*home:(dx*c-dz*s)*rate);
 vz=damp(vz,landing?(4-p.z)*home:(-dz*c-dx*s)*rate);
 const x=clamp(p.x+vx*dt,-35,35),z=clamp(p.z+vz*dt,-15,24);
 if(height>=floor(x,p.z))p.x=x;
 if(height>=floor(p.x,z))p.z=z;
 obj.rotation.set(clamp((vx*s+vz*c)*.018,-.16,.16),yaw,clamp((vz*s-vx*c)*.018,-.16,.16),"YXZ");
 rotors.forEach((r,i)=>r.rotation.y+=dt*(i%2?41:-41));
 }
 p.y=height+(fly?.109:0);
 if(landing&&!height){exit();return}
 obj.visible=fly?view!==1:view!==2;
 if(view===2){
 camera.position.set(p.x,p.y+(fly?4:2),p.z);
 camera.rotation.set(-Math.PI/2,yaw,0,"YXZ");label="Top down"
 }else if((fly&&view===0)||(!fly&&view===1)){
 const range=fly?(camera.aspect<1?5.2:4.3):15,angle=clamp(pitch,-1.15,fly?.07:.13);
 const focus=fly?.88:4.5;
 camera.position.set(p.x+range*s*Math.cos(angle),p.y+focus-range*Math.sin(angle),p.z+range*c*Math.cos(angle));
 camera.lookAt(p.x,p.y+focus,p.z);label="Follow"
 }else{
 camera.position.set(p.x,p.y+(fly?.35:1.92),p.z);camera.rotation.set(pitch,yaw,0,"YXZ");label=fly?"Onboard":"Basket"
 }
 }
 const rounded=Math.round(height),key=label+rounded+landing;
 if(key!==last){last=key;notify({id,view:label,height:rounded,landing})}
 }
 return {start,exit,update,active:()=>id>=0,drone:()=>id===0,near:(x:number,z:number)=>pads.findIndex(([a,b])=>Math.hypot(x-a,z-b)<2.4),
 cycle(){view=(view+1)%(id===3?2:3)},lift(v:number){manual=v},land(){if(id>=0&&id!==3){landing=true;launch=false;vx=vz=0}}}
}
