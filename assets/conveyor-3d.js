import {Scene, Color, OrthographicCamera, WebGLRenderer, Group, BoxGeometry, CylinderGeometry, MeshLambertMaterial, Mesh, HemisphereLight, DirectionalLight} from './vendor/three-conveyor.min.js';

// Illustrative mechanism: geometry is not tied to millimetres. Existing calculator values drive only motion.
export function createConveyor(host, onFailure) {
  const renderer = new WebGLRenderer({antialias:true, powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new Scene();
  scene.background = new Color(0xe3edf3);
  scene.add(new HemisphereLight(0xffffff, 0x527082, 2.2));
  const light = new DirectionalLight(0xffffff, 2);
  light.position.set(-3, 5, 4);
  scene.add(light);
  const camera = new OrthographicCamera(-5, 5, 3, -3, .1, 50);
  camera.position.set(8, 5.5, 8.5);
  camera.lookAt(0, .7, 0);
  const mat = color => new MeshLambertMaterial({color});
  const steel = mat(0x516b79), base = mat(0x304c5a), belt = mat(0x273844);
  const roller = mat(0x9ebcc8), motorMat = mat(0x2c6b98), gearMat = mat(0xd48029), stripe = mat(0x86c6d2);
  const puckMat = mat(0xefab51);
  function mesh(parent, geometry, material, x, y, z) {
    const object = new Mesh(geometry, material);
    object.position.set(x,y,z);
    parent.add(object);
    return object;
  }
  const box = (parent, w,h,d, m,x,y,z) => mesh(parent,new BoxGeometry(w,h,d),m,x,y,z);
  for (const x of [-2.6,2.6]) for (const z of [-.88,.88]) {
    box(scene,.18,.77,.18,steel,x,.385,z);
    box(scene,.37,.07,.34,base,x,.035,z);
  }
  for (const z of [-.91,.91]) box(scene,5.9,.23,.16,steel,0,.78,z);
  box(scene,5.55,.11,1.76,belt,0,1.08,0);
  const drums = [-2.74,2.74].map(x=>{
    const group = new Group(); group.position.set(x,.87,0); scene.add(group);
    mesh(group,new CylinderGeometry(.22,.22,2,28),roller,0,0,0).rotation.x=Math.PI/2;
    box(group,.10,.09,.05,stripe,.16,.06,1.01);
    box(group,.10,.09,.05,stripe,.16,.06,-1.01);
    return group;
  });
  box(scene,.66,.62,.54,gearMat,-2.74,.84,1.31);
  box(scene,.66,.59,.58,motorMat,-2.74,.84,1.86);
  const fan = new Group(); fan.position.set(-2.74,.84,2.17); scene.add(fan);
  mesh(fan,new CylinderGeometry(.2,.2,.08,24),base,0,0,0).rotation.x=Math.PI/2;
  box(fan,.28,.035,.08,stripe,0,0,.04);
  const ribs = Array.from({length:10},()=>box(scene,.055,.009,1.65,stripe,0,1.14,0));
  const marker = box(scene,.58,.3,.56,puckMat,0,1.3,0);
  let raf=0, previous=null, distance=0, drumAngle=0, motorAngle=0, rates=null, running=false, lost=false;
  const TAU=2*Math.PI;
  function render() {
    if (lost) return;
    ribs.forEach((rib,i)=>{ rib.position.x=((distance+i*.54)%5.4)-2.7; });
    marker.position.x=((distance+1.2)%5.2)-2.6;
    drums.forEach(group=>{group.rotation.z=-drumAngle;});
    fan.rotation.z=-motorAngle;
    renderer.render(scene,camera);
  }
  function tick(now) {
    raf=0;
    if (!running || !rates || lost) return;
    const dt=previous===null ? 0 : Math.min(.05,(now-previous)/1000);
    previous=now;
    const [mmS, shaftRPM, motorRPM]=rates;
    // Fixed visual scale, with a common limiter so all components stay synchronized at extreme inputs.
    const scale=Math.min(1, 4000/mmS, 600/shaftRPM, 2400/motorRPM);
    distance=(distance+(mmS/760)*scale*dt)%140.4;
    drumAngle=(drumAngle+shaftRPM*scale*TAU/480*dt)%TAU;
    motorAngle=(motorAngle+motorRPM*scale*TAU/480*dt)%TAU;
    render();
    raf=requestAnimationFrame(tick);
  }
  function setRunning(active) {
    running=active; previous=null;
    if(raf) cancelAnimationFrame(raf);
    raf=0;
    if(running && rates && !lost) raf=requestAnimationFrame(tick);
  }
  function resize(){
    if(lost) return;
    const w=host.clientWidth, h=host.clientHeight;
    if(w===0||h===0) return;
    const halfW=Math.max(4.15,2.45*w/h), halfH=halfW*h/w;
    camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();
  }
  renderer.domElement.addEventListener('webglcontextlost', event=>{
    event.preventDefault(); lost=true;setRunning(false);onFailure();
  });
  renderer.domElement.addEventListener('webglcontextrestored', ()=>{
    lost=false;resize();
  });
  host.replaceChildren(renderer.domElement);
  const observer=new ResizeObserver(resize);observer.observe(host);
  resize();
  return {
    setRunning,
    setRates(next){rates=next;if(!rates)setRunning(false);},
  };
}
