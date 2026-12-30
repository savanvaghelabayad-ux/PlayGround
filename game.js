import * as THREE from 'three';

const canvas = document.querySelector('#game-canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x84b7d0);
scene.fog = new THREE.FogExp2(0x87b8cd, 0.00048);
const camera = new THREE.PerspectiveCamera(64, innerWidth/innerHeight, .1, 3500);
scene.add(new THREE.HemisphereLight(0xc9edff,0x344452,2.4));
const sun = new THREE.DirectionalLight(0xffddb5,3.2); sun.position.set(-180,260,-90); sun.castShadow=true;
scene.add(sun); scene.add(new THREE.DirectionalLight(0x62dfff,1.1));

const sky = new THREE.Mesh(new THREE.SphereGeometry(2800,32,16), new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
vertexShader:'varying vec3 v;void main(){vec4 w=modelMatrix*vec4(position,1.0);v=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:'varying vec3 v;void main(){float h=normalize(v).y;vec3 c=mix(vec3(.28,.53,.68),vec3(.035,.095,.17),smoothstep(.02,.72,h));c=mix(vec3(.82,.70,.62),c,smoothstep(-.2,.07,h));gl_FragColor=vec4(c,1.0);}'})); scene.add(sky);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600,2600),new THREE.MeshStandardMaterial({color:0x172630,roughness:.88,metalness:.12}));
ground.rotation.x=-Math.PI/2; ground.position.y=-1; ground.receiveShadow=true; scene.add(ground);
const roadMat=new THREE.MeshStandardMaterial({color:0x202c34,roughness:.78,metalness:.18});
const roadLineMat=new THREE.MeshBasicMaterial({color:0xb5c2ad,transparent:true,opacity:.31});
const roadGeo=new THREE.BoxGeometry(1,.12,1);
function road(x,z,sx,sz,mat=roadMat,y=-.88){const m=new THREE.Mesh(roadGeo,mat);m.position.set(x,y,z);m.scale.set(sx,1,sz);scene.add(m)}
for(let i=-6;i<=6;i++){const p=i*145;road(p,0,20,1800);road(0,p,1800,20);for(let k=-8;k<9;k++){const q=k*105;road(p,q,1.1,5,roadLineMat,-.78);road(q,p,5,1.1,roadLineMat,-.78)}}

const buildingGeo=new THREE.BoxGeometry(1,1,1);
const buildingMat=new THREE.MeshStandardMaterial({color:0x344756,roughness:.52,metalness:.56,vertexColors:true});
const windowMats=[0x5bcde3,0xf2bd77,0x91c8e8,0x334a5a].map(c=>new THREE.MeshBasicMaterial({color:c}));
const buildings=[]; const buildingBatch=new THREE.InstancedMesh(buildingGeo,buildingMat,1200); buildingBatch.instanceMatrix.setUsage(THREE.StaticDrawUsage);buildingBatch.castShadow=true;buildingBatch.receiveShadow=true;scene.add(buildingBatch);
const windowBatches=windowMats.map(mat=>{const b=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,13000);b.instanceMatrix.setUsage(THREE.StaticDrawUsage);scene.add(b);return b});
const dummy=new THREE.Object3D(), white=new THREE.Color(); let counts=[0,0,0,0];
function addWindow(id,x,y,z,sx,sy,sz){const n=counts[id];if(n>=13000)return;dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();windowBatches[id].setMatrixAt(n,dummy.matrix);counts[id]++}
for(let gx=-6;gx<=6;gx++)for(let gz=-6;gz<=6;gz++){
  if(gx===0&&gz===0)continue;
  const bx=gx*145,bz=gz*145,count=Math.random()<.36?2:3;
  for(let b=0;b<count;b++){const w=18+Math.random()*16,d=18+Math.random()*16,h=25+Math.random()*87,x=bx+(Math.random()-.5)*86,z=bz+(Math.random()-.5)*86;
    buildings.push({x,z,w,d,h});const i=buildings.length-1;dummy.position.set(x,h/2-.8,z);dummy.scale.set(w,h,d);dummy.updateMatrix();buildingBatch.setMatrixAt(i,dummy.matrix);white.setHSL(.56+Math.random()*.055,.18+Math.random()*.12,.16+Math.random()*.11);buildingBatch.setColorAt(i,white);
    for(let r=1;r<h/5.5;r++){const y=r*5.5-.8;for(let c=0;c<w/4.7;c++)if(Math.random()<.76)addWindow(Math.floor(Math.random()*3),x-w/2+(c+.5)*w/(w/4.7),y,z+d/2+.065,2.1,1.35,.1);for(let c=0;c<d/4.7;c++)if(Math.random()<.73)addWindow(Math.floor(Math.random()*3),x+w/2+.065,y,z-d/2+(c+.5)*d/(d/4.7),.1,1.35,2.1)}
  }
}
buildingBatch.count=buildings.length;buildingBatch.instanceMatrix.needsUpdate=true;buildingBatch.instanceColor.needsUpdate=true;windowBatches.forEach((b,i)=>{b.count=counts[i];b.instanceMatrix.needsUpdate=true});

// Armor
const suits=[
 {name:'MARK LXXXV',desc:'BLEEDING EDGE · BALANCED',primary:0xa52a20,secondary:0xf0c36a,scale:.9},
 {name:'MARK III',desc:'CLASSIC RED · HIGH SPEED',primary:0xa91f18,secondary:0xd69c4c,scale:.86},
 {name:'STEALTH',desc:'BLACK OPS · LOW PROFILE',primary:0x25313a,secondary:0x79d1df,scale:.88},
 {name:'SILVER CENTURION',desc:'ARMORED PLATFORM · HEAVY',primary:0x88949b,secondary:0xb61d22,scale:.94},
 {name:'RESCUE',desc:'MEDICAL RESPONSE · AGILE',primary:0xa93a40,secondary:0xe3dfd1,scale:.87},
 {name:'HULKBUSTER',desc:'HEAVY ASSAULT · MAXIMUM',primary:0x8f3023,secondary:0xc5a268,scale:1.38}
]; let suitIndex=0, suitRoot;
function makeArmor(){if(suitRoot)scene.remove(suitRoot);const s=suits[suitIndex];const g=new THREE.Group();const red=new THREE.MeshStandardMaterial({color:s.primary,metalness:.72,roughness:.25});const gold=new THREE.MeshStandardMaterial({color:s.secondary,metalness:.68,roughness:.25});const dark=new THREE.MeshStandardMaterial({color:0x111820,metalness:.8,roughness:.22});const glow=new THREE.MeshBasicMaterial({color:0x66efff});
  function box(name,px,py,pz,w,h,d,mat=red){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.name=name;m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m}
  box('torso',0,0,0,1.1,1.45,.72,red);box('chest',0,.38,-.38,.72,.32,.12,gold);box('head',0,1.25,-.02,.62,.58,.58,red);box('face',0,1.25,-.34,.42,.34,.09,gold);
  [-1,1].forEach(side=>{box('arm',side*1.15,.18,-.02,.38,1.25,.48,red);box('forearm',side*1.22,-.85,-.02,.42,.82,.5,dark);box('hand',side*1.22,-1.35,-.02,.48,.38,.42,red);box('leg',side*.42,-1.55,.0,.48,1.5,.58,red);box('boot',side*.42,-2.35,-.13,.55,.58,.82,dark);});
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.07,24),glow);core.rotation.x=Math.PI/2;core.position.set(0,.38,-.44);g.add(core);
  [-1,1].forEach(side=>{const palm=new THREE.Mesh(new THREE.CircleGeometry(.13,16),glow);palm.position.set(side*1.22,-1.37,-.28);palm.rotation.y=side<0?-.1:.1;g.add(palm)});
  g.scale.setScalar(s.scale);g.rotation.y=Math.PI;scene.add(g);suitRoot=g;
}
makeArmor();

const state={started:false,health:100,cores:0,boost:false,braking:false,fireCooldown:0};
const keys={};const player={pos:new THREE.Vector3(0,42,260),vel:new THREE.Vector3(),yaw:0,pitch:-.08};
 camera.position.set(0,54,290);camera.lookAt(0,40,230);
const rings=[];
function makeRing(i){const r= new THREE.Mesh(new THREE.TorusGeometry(10,1.15,12,48),new THREE.MeshBasicMaterial({color:i%2?0x77efff:0xffc86b,transparent:true,opacity:.92}));const ring=new THREE.Group();ring.add(r);ring.userData.particles=[];for(let j=0;j<8;j++){const p=new THREE.Mesh(new THREE.SphereGeometry(.28,6,6),new THREE.MeshBasicMaterial({color:0x91edff}));const a=j*Math.PI/4;p.position.set(Math.cos(a)*12,Math.sin(a)*12,0);ring.add(p)}ring.position.set(i%2?rand(-280,280):rand(-120,120),38+rand(8,55),rand(-650,650));ring.rotation.y=rand(-.2,.2);scene.add(ring);rings.push(ring)}
for(let i=0;i<5;i++)makeRing(i);

const drones=[];
function makeDrone(i){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:0x26343e,metalness:.75,roughness:.25});const red=new THREE.MeshBasicMaterial({color:0xff5c4a});const body=new THREE.Mesh(new THREE.SphereGeometry(2.2,12,8),mat);g.add(body);[-1,1].forEach(s=>{const wing=new THREE.Mesh(new THREE.BoxGeometry(5,.25,1.2),mat);wing.position.x=s*4.2;g.add(wing);const eye=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),red);eye.position.set(s*2,0,-1.7);g.add(eye)});g.position.set(rand(-350,350),rand(35,110),rand(-500,500));g.userData.base=g.position.clone();g.userData.offset=rand(0,Math.PI*2);scene.add(g);drones.push(g)}
for(let i=0;i<7;i++)makeDrone(i);

const projectiles=[], particles=[];
function fire(){if(!state.started||state.fireCooldown>0)return;state.fireCooldown=.16;playTone(220,.09,'sawtooth');[-1,1].forEach(side=>{const origin=suitRoot.localToWorld(new THREE.Vector3(side*1.22,-1.37,-.3));const dir=new THREE.Vector3(0,0,-1).applyQuaternion(suitRoot.quaternion);const m=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshBasicMaterial({color:0x76efff}));m.position.copy(origin);m.userData.vel=dir.multiplyScalar(240);m.userData.life=2;scene.add(m);projectiles.push(m)})}
function burst(pos,color=0x77efff){for(let i=0;i<18;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.12,5,4),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));p.position.copy(pos);p.userData.vel=new THREE.Vector3(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(rand(8,24));p.userData.life=rand(.35,.7);scene.add(p);particles.push(p)}}

function toast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1800)}
function updateSuitUI(){const s=suits[suitIndex];document.querySelector('#suit-name').textContent=s.name;document.querySelector('#suit-desc').textContent=s.desc;document.querySelectorAll('.suit-dot').forEach((d,i)=>d.classList.toggle('active',i===suitIndex))}
const suitList=document.querySelector('#suit-list');suits.forEach((s,i)=>{const b=document.createElement('button');b.className='suit-dot'+(i===0?' active':'');b.title=s.name;b.onclick=()=>{suitIndex=i;makeArmor();updateSuitUI()};suitList.appendChild(b)});

function begin(){state.started=true;document.querySelector('#start-overlay')?.classList.add('hidden');document.querySelector('#launch-btn')?.classList.add('active');document.querySelector('#mission-state').textContent='ACTIVE';playTone(520,.16);toast('FLIGHT SYSTEMS ENGAGED');}
function playTone(frequency,duration=.12,type='sine'){if(!playTone.enabled)return;const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;playTone.context??=new AudioContextClass();const context=playTone.context;if(context.state==='suspended')context.resume();const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,context.currentTime);gain.gain.setValueAtTime(.045,context.currentTime);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+duration);oscillator.connect(gain);gain.connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+duration)}
playTone.enabled=false;document.querySelector('#sound-btn')?.addEventListener('click',e=>{playTone.enabled=!playTone.enabled;e.currentTarget.setAttribute('aria-pressed',String(playTone.enabled));document.querySelector('#sound-icon').textContent=playTone.enabled?'♪':'♫';if(playTone.enabled)playTone(660,.18)});
document.querySelector('#start-game')?.addEventListener('click',begin);document.querySelector('#launch-btn')?.addEventListener('click',begin);
document.querySelector('#replay-btn')?.addEventListener('click',()=>location.reload());document.querySelector('#suit-prev')?.addEventListener('click',()=>{suitIndex=(suitIndex+suits.length-1)%suits.length;makeArmor();updateSuitUI()});document.querySelector('#suit-next')?.addEventListener('click',()=>{suitIndex=(suitIndex+1)%suits.length;makeArmor();updateSuitUI()});
document.querySelector('#fire-btn')?.addEventListener('pointerdown',fire);document.querySelector('#boost-btn')?.addEventListener('pointerdown',()=>state.boost=true);document.querySelector('#boost-btn')?.addEventListener('pointerup',()=>state.boost=false);
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='ShiftLeft'||e.code==='ShiftRight')state.boost=true;if(e.code==='ArrowUp')suitIndex=(suitIndex+1)%suits.length,makeArmor(),updateSuitUI();if(e.code==='ArrowDown')suitIndex=(suitIndex+suits.length-1)%suits.length,makeArmor(),updateSuitUI();if(e.code==='KeyF'||e.code==='ControlLeft')fire()});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight')state.boost=false});
canvas.addEventListener('click',()=>{if(state.started)canvas.requestPointerLock?.()});
canvas.addEventListener('mousedown',e=>{if(e.button===0)fire()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){player.yaw-=e.movementX*.0022;player.pitch=THREE.MathUtils.clamp(player.pitch-e.movementY*.0022,-1.05,.8)}});

const pad=document.querySelector('#touch-pad'),knob=pad?.querySelector('.touch-knob');let touch={x:0,y:0};
function touchVec(e){const t=e.touches[0];if(!t)return;const r=pad.getBoundingClientRect();touch.x=THREE.MathUtils.clamp((t.clientX-r.left-r.width/2)/(r.width/2),-1,1);touch.y=THREE.MathUtils.clamp((t.clientY-r.top-r.height/2)/(r.height/2),-1,1);if(knob)knob.style.transform=`translate(${touch.x*29}px,${touch.y*29}px)`}
pad?.addEventListener('touchstart',touchVec,{passive:true});pad?.addEventListener('touchmove',touchVec,{passive:true});pad?.addEventListener('touchend',()=>{touch.x=touch.y=0;if(knob)knob.style.transform='translate(0,0)'},{passive:true});
[['touch-up','Space'],['touch-down','ControlLeft'],['touch-fire','KeyF'],['touch-boost','ShiftLeft']].forEach(([id,code])=>{const b=document.querySelector('#'+id);b?.addEventListener('touchstart',e=>{e.preventDefault();keys[code]=true;if(code==='KeyF')fire();if(code==='ShiftLeft')state.boost=true},{passive:false});b?.addEventListener('touchend',()=>{keys[code]=false;if(code==='ShiftLeft')state.boost=false},{passive:true})});

const clock=new THREE.Clock();let elapsed=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;state.fireCooldown=Math.max(0,state.fireCooldown-dt);
  if(state.started){if(keys.ArrowLeft)player.yaw+=dt*.8;if(keys.ArrowRight)player.yaw-=dt*.8;const forward=new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));let desired=new THREE.Vector3();if(keys.KeyW||touch.y<-.15)desired.add(forward);if(keys.KeyS||touch.y>.15)desired.sub(forward);if(keys.KeyA||touch.x<-.15)desired.sub(right);if(keys.KeyD||touch.x>.15)desired.add(right);if(keys.Space)desired.y+=1;if(keys.ControlLeft||keys.KeyX)desired.y-=1;if(desired.lengthSq())desired.normalize();const thrust=state.boost?82:42;player.vel.lerp(desired.multiplyScalar(thrust),1-Math.exp(-dt*3));player.pos.addScaledVector(player.vel,dt);player.pos.x=THREE.MathUtils.clamp(player.pos.x,-850,850);player.pos.z=THREE.MathUtils.clamp(player.pos.z,-850,850);player.pos.y=THREE.MathUtils.clamp(player.pos.y,12,240);}
  if(suitRoot){suitRoot.position.copy(player.pos);suitRoot.rotation.set(player.pitch,player.yaw,0);suitRoot.position.y-=3}
  const behind=new THREE.Vector3(0,12,30).applyAxisAngle(new THREE.Vector3(0,1,0),player.yaw).add(player.pos);camera.position.lerp(behind,1-Math.exp(-dt*5));const lookDirection=new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));camera.lookAt(player.pos.clone().add(lookDirection.multiplyScalar(30))); 
  rings.forEach((ring,i)=>{ring.rotation.z+=dt*.25;ring.children.forEach((c,j)=>{if(j>0)c.position.y=Math.sin(elapsed*2+j)*12});if(ring.visible&&state.started&&ring.position.distanceTo(player.pos)<12){ring.visible=false;state.cores++;burst(ring.position,0xffc86b);toast(`ARC CORE ${state.cores} / 5`);document.querySelector('#core-count').innerHTML=`${state.cores} <span>/ 5</span>`;document.querySelector('#mission-progress').style.width=`${state.cores*20}%`;playTone(720,.24);if(state.cores===5){document.querySelector('#mission-complete').classList.add('show');document.querySelector('#mission-state').textContent='COMPLETE';state.started=false}}});
  drones.forEach((d,i)=>{d.position.x=d.userData.base.x+Math.sin(elapsed*.7+d.userData.offset)*18;d.position.y=d.userData.base.y+Math.sin(elapsed*1.2+d.userData.offset)*5;d.lookAt(player.pos);if(state.started&&d.position.distanceTo(player.pos)<28&&Math.random()<dt*.8){state.health=THREE.MathUtils.clamp(state.health-2,0,100);burst(d.position,0xff674a)}});
  for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.position.addScaledVector(p.userData.vel,dt);p.userData.life-=dt;let hit=false;for(const d of drones){if(p.position.distanceTo(d.position)<4){hit=true;burst(d.position,0xff744e);d.userData.base.set(rand(-350,350),rand(35,110),rand(-500,500));d.position.copy(d.userData.base);break}}if(p.userData.life<=0||hit){scene.remove(p);projectiles.splice(i,1)}}
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.position.addScaledVector(p.userData.vel,dt);p.userData.life-=dt;p.material.opacity=Math.max(0,p.userData.life*1.5);if(p.userData.life<=0){scene.remove(p);particles.splice(i,1)}}
  document.querySelector('#health-value').textContent=`${Math.round(state.health)}%`;document.querySelector('#health-bar').style.width=`${state.health}%`;document.querySelector('#altitude').textContent=String(Math.round(player.pos.y)).padStart(3,'0');document.querySelector('#speed').textContent=String(Math.round(player.vel.length()*3)).padStart(3,'0');document.querySelector('#thrust-fill').style.width=`${Math.min(100,player.vel.length()*1.2)}%`;document.querySelector('#thrust-value').textContent=String(Math.round(player.vel.length()*1.2)).padStart(2,'0');const deg=((player.yaw*180/Math.PI)%360+360)%360;document.querySelector('#heading').textContent=`${deg<22.5||deg>=337.5?'N':deg<67.5?'NE':deg<112.5?'E':deg<157.5?'SE':deg<202.5?'S':deg<247.5?'SW':deg<292.5?'W':'NW'} ${String(Math.round(deg)).padStart(3,'0')}°`;
  renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8))});
