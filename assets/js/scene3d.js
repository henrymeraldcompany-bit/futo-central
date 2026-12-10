import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {
  let activeScene = null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function mountScene() {
    const canvas = document.getElementById("futo3dCanvas");
    const stage = document.getElementById("futoSceneStage");
    const film = document.getElementById("campusFilm");
    if (!canvas || !stage || !film) return;
    if (activeScene && activeScene.stage === stage) return;
    if (activeScene) activeScene.destroy();

    const lowPower = window.innerWidth < 760 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !lowPower,
        powerPreference: "high-performance",
        stencil: false
      });
    } catch (error) {
      stage.classList.add("photo-fallback");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.45));
    renderer.setSize(Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight), false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.shadowMap.enabled = !lowPower;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, stage.clientWidth / stage.clientHeight, 0.1, 240);
    camera.position.set(39, 19, 52);
    camera.lookAt(0, 4.5, 0);

    scene.add(new THREE.HemisphereLight(0xe9f5ec, 0x344738, 2.0));
    const sun = new THREE.DirectionalLight(0xffe4bb, 3.2);
    sun.position.set(-24, 31, 29);
    sun.castShadow = !lowPower;
    sun.shadow.mapSize.set(lowPower ? 512 : 1024, lowPower ? 512 : 1024);
    sun.shadow.camera.left = -48;
    sun.shadow.camera.right = 48;
    sun.shadow.camera.top = 44;
    sun.shadow.camera.bottom = -38;
    sun.shadow.bias = -0.0002;
    scene.add(sun);
    const skyFill = new THREE.DirectionalLight(0xa9d9e4, 1.15);
    skyFill.position.set(28, 14, -24);
    scene.add(skyFill);

    const world = new THREE.Group();
    scene.add(world);
    const building = new THREE.Group();
    world.add(building);

    const wall = new THREE.MeshStandardMaterial({color:0xb9a17f,roughness:0.9});
    const warmWall = new THREE.MeshStandardMaterial({color:0xcbb894,roughness:0.88});
    const trim = new THREE.MeshStandardMaterial({color:0xe5d7bd,roughness:0.76});
    const roofMat = new THREE.MeshStandardMaterial({color:0x2e3839,roughness:0.8,metalness:0.12,side:THREE.DoubleSide});
    const roofEdge = new THREE.MeshStandardMaterial({color:0x4c5552,roughness:0.72});
    const blueGlass = new THREE.MeshPhysicalMaterial({color:0x24546b,roughness:0.18,metalness:0.35,clearcoat:0.8,clearcoatRoughness:0.12});
    const shadowGlass = new THREE.MeshStandardMaterial({color:0x173f50,roughness:0.28,metalness:0.18});
    const darkTrim = new THREE.MeshStandardMaterial({color:0x5d5c50,roughness:0.76});
    const asphalt = new THREE.MeshStandardMaterial({color:0x343a37,roughness:0.96});
    const paving = new THREE.MeshStandardMaterial({color:0xb8b9aa,roughness:0.94});
    const lawn = new THREE.MeshStandardMaterial({color:0x426546,roughness:1});
    const hedge = new THREE.MeshStandardMaterial({color:0x2e593b,roughness:1});
    const trunkMat = new THREE.MeshStandardMaterial({color:0x68523b,roughness:1});
    const leafMats = [
      new THREE.MeshStandardMaterial({color:0x28533b,roughness:1}),
      new THREE.MeshStandardMaterial({color:0x416f48,roughness:1}),
      new THREE.MeshStandardMaterial({color:0x315f40,roughness:1})
    ];

    function box(parent, width, height, depth, material, x, y, z, cast = true, receive = true) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),material);
      mesh.position.set(x,y,z);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      return mesh;
    }

    function gableRoof(parent, width, depth, eaves, peak, x, z) {
      const a=[x-width/2,eaves,z-depth/2], b=[x+width/2,eaves,z-depth/2];
      const c=[x+width/2,eaves,z+depth/2], d=[x-width/2,eaves,z+depth/2];
      const e=[x-width/2,peak,z], f=[x+width/2,peak,z];
      const values=[];
      const tri=(p,q,r)=>values.push(...p,...q,...r);
      const quad=(p,q,r,s)=>{tri(p,q,r);tri(p,r,s);};
      quad(a,b,f,e);
      quad(d,e,f,c);
      tri(a,d,e);
      tri(b,f,c);
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute("position",new THREE.Float32BufferAttribute(values,3));
      geometry.computeVertexNormals();
      const mesh=new THREE.Mesh(geometry,roofMat);
      mesh.castShadow=true;
      mesh.receiveShadow=true;
      parent.add(mesh);
      box(parent,width+0.55,0.17,0.3,roofEdge,x,eaves+0.03,z+depth/2,false,false);
      box(parent,width+0.55,0.17,0.3,roofEdge,x,eaves+0.03,z-depth/2,false,false);
      box(parent,0.22,0.18,depth+0.3,roofEdge,x-width/2,eaves+0.03,z,false,false);
      box(parent,0.22,0.18,depth+0.3,roofEdge,x+width/2,eaves+0.03,z,false,false);
      return mesh;
    }

    function frontWindow(x,y,z,w,h,mat=blueGlass) {
      box(building,w+0.22,h+0.18,0.15,trim,x,y,z,false,false);
      box(building,w,h,0.08,mat,x,y,z+0.08,false,false);
      box(building,0.055,h,0.035,trim,x,y,z+0.13,false,false);
      box(building,w,0.055,0.035,trim,x,y,z+0.13,false,false);
    }

    function sideWindow(x,y,z,w,h,side) {
      box(building,0.15,h+0.18,w+0.22,trim,x,y,z,false,false);
      box(building,0.08,h,w,blueGlass,x+(side>0?0.08:-0.08),y,z,false,false);
      box(building,0.035,h,0.055,trim,x+(side>0?0.13:-0.13),y,z,false,false);
    }

    // The Senate Building silhouette follows the public FUTO photograph:
    // a noticeably taller left-side administration block connected to a
    // long, lower administrative wing, with dark sloping roofs and blue glazing.
    // Proportions and unseen elevations are illustrative, not surveyed.
    box(building,13.2,13.1,10.6,wall,-9.5,6.75,-0.7);
    box(building,13.55,0.32,10.95,trim,-9.5,13.38,-0.7);
    gableRoof(building,14.2,11.6,13.48,16.25,-9.5,-0.7);

    // Long lower administrative wing, joined to the tower block.
    box(building,27.5,6.4,9.1,warmWall,8.0,3.35,-0.35);
    box(building,27.9,0.3,9.45,trim,8.0,6.63,-0.35);
    gableRoof(building,28.7,10.0,6.77,9.4,8.0,-0.35);

    // A lower wing receding behind the tall block gives the building depth.
    box(building,11.0,5.9,8.7,wall,-16.0,3.1,-9.2);
    box(building,11.4,0.25,9.0,trim,-16.0,6.15,-9.2);
    gableRoof(building,12.0,9.5,6.28,8.55,-16.0,-9.2);

    // Tall tower facade: vertical window bands and a prominent blue upper ribbon.
    for(let row=0;row<3;row++){
      const y=3.1+row*3.0;
      for(let col=0;col<4;col++){
        frontWindow(-14.0+col*3.0,y,4.66,1.72,1.55,row===2?blueGlass:shadowGlass);
      }
    }
    for(let row=0;row<2;row++){
      for(let col=0;col<3;col++){
        sideWindow(-16.13,3.0+row*3.1,-4.3+col*3.25,1.7,1.55,-1);
      }
    }

    // Long wing's rhythm of rectangular windows and wall bays.
    for(let row=0;row<2;row++){
      for(let col=0;col<9;col++){
        const x=-3.9+col*2.85;
        frontWindow(x,1.78+row*2.9,4.27,1.3,1.15,row===1?blueGlass:shadowGlass);
      }
    }
    for(let col=0;col<6;col++){
      sideWindow(21.83,1.9,-3.7+col*1.35,0.95,1.15,1);
    }

    // Main entrance porch with square piers and a broad stepped platform.
    box(building,9.5,0.42,1.7,trim,-9.4,4.0,5.5);
    for(let col=0;col<5;col++){
      const x=-13.0+col*1.8;
      box(building,0.34,3.25,0.38,trim,x,2.2,5.9);
      box(building,0.66,0.2,0.68,trim,x,3.92,5.9,false,false);
      box(building,0.58,0.15,0.58,trim,x,0.56,5.9,false,false);
    }
    box(building,7.2,0.28,1.5,darkTrim,-9.4,0.68,6.4,false,true);
    box(building,8.0,0.2,1.1,paving,-9.4,0.43,7.25,false,true);
    box(building,9.0,0.16,1.1,paving,-9.4,0.25,8.0,false,true);

    // Plaque placed on the tower facade. The text is part of the 3D model.
    const plaqueCanvas=document.createElement("canvas");
    plaqueCanvas.width=900;
    plaqueCanvas.height=180;
    const plaqueContext=plaqueCanvas.getContext("2d");
    plaqueContext.fillStyle="#203e32";
    plaqueContext.fillRect(0,0,900,180);
    plaqueContext.strokeStyle="#d9bd86";
    plaqueContext.lineWidth=7;
    plaqueContext.strokeRect(8,8,884,164);
    plaqueContext.fillStyle="#f5ead2";
    plaqueContext.textAlign="center";
    plaqueContext.font="700 42px Arial";
    plaqueContext.fillText("FEDERAL UNIVERSITY OF TECHNOLOGY",450,75);
    plaqueContext.font="600 33px Arial";
    plaqueContext.fillText("OWERRI  ·  SENATE BUILDING",450,128);
    const plaqueTexture=new THREE.CanvasTexture(plaqueCanvas);
    plaqueTexture.colorSpace=THREE.SRGBColorSpace;
    const plaque=new THREE.Mesh(new THREE.PlaneGeometry(8.7,1.74),new THREE.MeshBasicMaterial({map:plaqueTexture,side:THREE.DoubleSide}));
    plaque.position.set(-9.5,5.15,4.77);
    building.add(plaque);

    // Forecourt, circular traffic island, curbs and approach.
    const grounds=new THREE.Mesh(new THREE.PlaneGeometry(170,150),lawn);
    grounds.rotation.x=-Math.PI/2;
    grounds.position.set(0,-0.12,0);
    grounds.receiveShadow=true;
    world.add(grounds);
    const forecourt=new THREE.Mesh(new THREE.PlaneGeometry(70,40),paving);
    forecourt.rotation.x=-Math.PI/2;
    forecourt.position.set(-3,0.01,13.4);
    forecourt.receiveShadow=true;
    world.add(forecourt);
    const road=new THREE.Mesh(new THREE.RingGeometry(8.1,12.5,96),asphalt);
    road.rotation.x=-Math.PI/2;
    road.position.set(-5.0,0.06,20.8);
    road.receiveShadow=true;
    world.add(road);
    const island=new THREE.Mesh(new THREE.CircleGeometry(8.0,72),lawn);
    island.rotation.x=-Math.PI/2;
    island.position.set(-5.0,0.08,20.8);
    world.add(island);
    const approach=new THREE.Mesh(new THREE.PlaneGeometry(9.0,19),paving);
    approach.rotation.x=-Math.PI/2;
    approach.position.set(-9.5,0.08,12.7);
    world.add(approach);

    // A tall evergreen in the foreground and campus trees to the sides.
    function conifer(x,z,height) {
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.25,height*0.32,8),trunkMat);
      trunk.position.set(x,height*0.16,z);
      trunk.castShadow=true;
      world.add(trunk);
      for(let tier=0;tier<6;tier++){
        const radius=height*(0.19-tier*0.022);
        const cone=new THREE.Mesh(new THREE.ConeGeometry(radius,height*0.3,9),tier%2?leafMats[1]:leafMats[0]);
        cone.position.set(x,height*(0.28+tier*0.12),z);
        cone.castShadow=true;
        world.add(cone);
      }
    }
    conifer(-23,9.0,15.5);
    conifer(25,8.5,7.5);
    conifer(25,-9.0,6.2);
    conifer(-27,-12.0,7.8);
    for(const side of [-1,1]){
      for(let i=0;i<7;i++){
        const x=-14+i*4.1;
        const bush=box(world,2.3,0.7,0.9,hedge,x,0.36,side===1?9.1:-7.0,true,true);
        bush.rotation.y=side*0.025;
      }
    }

    // Nigerian flags on the building approach.
    const flagCanvas=document.createElement("canvas");
    flagCanvas.width=300;flagCanvas.height=180;
    const flagCtx=flagCanvas.getContext("2d");
    flagCtx.fillStyle="#008751";flagCtx.fillRect(0,0,100,180);
    flagCtx.fillStyle="#ffffff";flagCtx.fillRect(100,0,100,180);
    flagCtx.fillStyle="#008751";flagCtx.fillRect(200,0,100,180);
    const flagTexture=new THREE.CanvasTexture(flagCanvas);
    flagTexture.colorSpace=THREE.SRGBColorSpace;
    const flags=[];
    for(const x of [-4.0,2.2]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.06,6.6,8),trim);
      pole.position.set(x,3.3,11.0);
      world.add(pole);
      const geometry=new THREE.PlaneGeometry(1.75,1.05,12,5);
      const flag=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:flagTexture,side:THREE.DoubleSide}));
      flag.position.set(x+0.9,5.6,11.0);
      flag.userData.base=geometry.attributes.position.array.slice();
      world.add(flag);
      flags.push(flag);
    }

    // Small, slow-moving atmosphere particles.
    const particleCount=lowPower?38:105;
    const particlePositions=new Float32Array(particleCount*3);
    for(let i=0;i<particleCount;i++){
      particlePositions[i*3]=(Math.random()-0.5)*75;
      particlePositions[i*3+1]=1+Math.random()*19;
      particlePositions[i*3+2]=(Math.random()-0.5)*55;
    }
    const particleGeometry=new THREE.BufferGeometry();
    particleGeometry.setAttribute("position",new THREE.BufferAttribute(particlePositions,3));
    const particles=new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:0xffe2ad,size:lowPower?0.055:0.075,transparent:true,opacity:0.45,sizeAttenuation:true}));
    world.add(particles);

    const pointer={down:false,lastX:0,dragAngle:0,x:0,y:0};
    let scrollProgress=0;
    let raf=0;
    let lastFrame=0;
    let visible=true;
    let destroyed=false;
    const clock=new THREE.Clock();

    function updateScroll(){
      const rect=film.getBoundingClientRect();
      const distance=Math.max(1,film.offsetHeight-window.innerHeight);
      scrollProgress=clamp(-rect.top/distance,0,1);
      const index=Math.min(3,Math.floor(scrollProgress*4));
      stage.dataset.chapter=String(index+1);
      const hud=stage.querySelector(".hud-model-number");
      if(hud)hud.textContent="0"+(index+1)+" — 04";
    }
    function pointerMove(event){
      const rect=stage.getBoundingClientRect();
      pointer.x=((event.clientX-rect.left)/Math.max(1,rect.width))*2-1;
      pointer.y=((event.clientY-rect.top)/Math.max(1,rect.height))*2-1;
      if(pointer.down){
        const dx=event.clientX-pointer.lastX;
        pointer.lastX=event.clientX;
        pointer.dragAngle+=dx*0.006;
      }
    }
    function pointerDown(event){
      pointer.down=true;
      pointer.lastX=event.clientX;
      if(canvas.setPointerCapture)canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("is-dragging");
    }
    function pointerUp(){
      pointer.down=false;
      canvas.classList.remove("is-dragging");
    }
    function resize(){
      if(!stage.isConnected)return;
      const width=Math.max(1,stage.clientWidth),height=Math.max(1,stage.clientHeight);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,lowPower?1:1.45));
      renderer.setSize(width,height,false);
    }
    function onVisibility(){visible=!document.hidden;}
    function renderFrame(now=0){
      if(destroyed)return;
      raf=requestAnimationFrame(renderFrame);
      if(!visible||document.hidden)return;
      if(lowPower&&now-lastFrame<1000/30)return;
      lastFrame=now;
      const elapsed=clock.getElapsedTime();
      const autoDrift=reducedMotion?0:1;
      const orbitAngle=0.95-scrollProgress*1.82+pointer.dragAngle+pointer.x*0.06;
      const zoom=Math.sin(scrollProgress*Math.PI);
      const radius=62-zoom*10.5;
      const cameraHeight=18.5-zoom*2.6+pointer.y*0.95;
      const desired=new THREE.Vector3(Math.sin(orbitAngle)*radius,cameraHeight,Math.cos(orbitAngle)*radius);
      camera.position.lerp(desired,reducedMotion?1:0.055);
      camera.lookAt(-1.5,5.0+zoom*0.3,0);
      if(autoDrift){
        building.position.y=Math.sin(elapsed*0.62)*0.018;
        particles.rotation.y+=0.00018;
        flags.forEach(flag=>{
          const attr=flag.geometry.attributes.position;
          const base=flag.userData.base;
          for(let i=0;i<attr.count;i++){
            const x=base[i*3],y=base[i*3+1];
            attr.setZ(i,Math.sin(elapsed*2.0+x*2.2)*0.095*(x+0.9)*(y/1.05));
          }
          attr.needsUpdate=true;
          flag.geometry.computeVertexNormals();
        });
      }
      renderer.render(scene,camera);
    }

    function cleanup(){
      destroyed=true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize",resize);
      window.removeEventListener("scroll",updateScroll);
      document.removeEventListener("visibilitychange",onVisibility);
      canvas.removeEventListener("pointermove",pointerMove);
      canvas.removeEventListener("pointerdown",pointerDown);
      canvas.removeEventListener("pointerup",pointerUp);
      canvas.removeEventListener("pointercancel",pointerUp);
      stage.classList.remove("webgl-ready");
      renderer.dispose();
      scene.traverse(object=>{
        if(object.geometry)object.geometry.dispose();
        if(object.material){
          if(Array.isArray(object.material))object.material.forEach(material=>material.dispose());
          else object.material.dispose();
        }
      });
    }

    canvas.addEventListener("pointermove",pointerMove);
    canvas.addEventListener("pointerdown",pointerDown);
    canvas.addEventListener("pointerup",pointerUp);
    canvas.addEventListener("pointercancel",pointerUp);
    window.addEventListener("resize",resize,{passive:true});
    window.addEventListener("scroll",updateScroll,{passive:true});
    document.addEventListener("visibilitychange",onVisibility);
    let intersection=null;
    if("IntersectionObserver" in window){
      intersection=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);},{threshold:0.01});
      intersection.observe(stage);
    }
    const originalCleanup=cleanup;
    cleanup=()=>{if(intersection)intersection.disconnect();originalCleanup();};
    resize();
    updateScroll();
    stage.classList.add("webgl-ready");
    renderFrame();
    activeScene={stage,destroy:cleanup};
  }

  function disconnectScene(){
    if(activeScene){activeScene.destroy();activeScene=null;}
  }

  function animateContent(){
    const root=document.getElementById("pageContent");
    if(!root)return;
    root.classList.remove("route-enter");
    void root.offsetWidth;
    root.classList.add("route-enter");
    const targets=root.querySelectorAll("[data-reveal],.page-heading,.content-section,.notice,.grid-2>.panel,.grid-3>.info-card,.grid-2>.info-card");
    if(reducedMotion||!("IntersectionObserver" in window)){
      targets.forEach(element=>element.classList.add("is-visible"));
    }else{
      const observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting){
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },{threshold:0.08,rootMargin:"0px 0px -5% 0px"});
      targets.forEach(element=>{
        element.classList.add("motion-reveal");
        observer.observe(element);
      });
    }
    if(!reducedMotion&&window.matchMedia("(hover: hover) and (pointer: fine)").matches){
      root.querySelectorAll(".explore-card,.service-tile,.info-card,.school-card").forEach(card=>{
        if(card.dataset.depthReady)return;
        card.dataset.depthReady="1";
        card.addEventListener("pointermove",event=>{
          const rect=card.getBoundingClientRect();
          const px=(event.clientX-rect.left)/rect.width;
          const py=(event.clientY-rect.top)/rect.height;
          const rx=(0.5-py)*3.8,ry=(px-0.5)*5;
          card.style.transform="perspective(900px) rotateX("+rx+"deg) rotateY("+ry+"deg) translateY(-3px)";
        });
        card.addEventListener("pointerleave",()=>{card.style.transform="";});
      });
    }
    root.querySelectorAll("[data-count]").forEach(element=>{
      const target=Number(element.getAttribute("data-count"));
      if(!Number.isFinite(target))return;
      if(reducedMotion){element.textContent=String(target);return;}
      const started=performance.now();
      function tick(time){
        const progress=Math.min(1,(time-started)/950);
        element.textContent=String(Math.round(target*(1-Math.pow(1-progress,3))));
        if(progress<1&&element.isConnected)requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function pageChanged(event){
    const page=event&&event.detail&&event.detail.page;
    if(page==="home"){
      requestAnimationFrame(()=>{mountScene();animateContent();});
    }else{
      disconnectScene();
      animateContent();
    }
  }
  function updateGlobalScroll(){
    const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    const progress=clamp(window.scrollY/max,0,1);
    document.documentElement.style.setProperty("--site-scroll",progress);
  }
  window.addEventListener("futo:page-rendered",pageChanged);
  window.addEventListener("scroll",updateGlobalScroll,{passive:true});
  window.addEventListener("resize",updateGlobalScroll,{passive:true});
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",()=>pageChanged({detail:{page:location.hash.slice(1)||"home"}}),{once:true});
  }else{
    pageChanged({detail:{page:location.hash.slice(1)||"home"}});
  }
  updateGlobalScroll();
})();