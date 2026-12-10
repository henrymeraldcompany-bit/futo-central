import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {
  let activeScene = null;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mountScene() {
    const canvas = document.getElementById("futo3dCanvas");
    const stage = document.getElementById("futoSceneStage");
    if (!canvas || !stage) return;
    if (activeScene && activeScene.stage === stage) return;
    if (activeScene) activeScene.destroy();

    const lowPower = window.innerWidth < 760 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !lowPower && window.devicePixelRatio < 2,
        powerPreference: "high-performance"
      });
    } catch (error) {
      console.warn("FUTO 3D scene unavailable; keeping the campus image fallback.", error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.1 : 1.6));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !lowPower;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x4388a8);
    scene.fog = new THREE.FogExp2(0x4388a8, 0.012);

    const camera = new THREE.PerspectiveCamera(34, stage.clientWidth / stage.clientHeight, 0.1, 180);
    camera.position.set(21, 12.8, 25);
    camera.lookAt(0, 6.5, 0);

    const hemi = new THREE.HemisphereLight(0xdff7ff, 0x273d36, 2.0);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffe4b7, 3.4);
    sun.position.set(-13, 24, 15);
    sun.castShadow = !lowPower;
    sun.shadow.mapSize.set(lowPower ? 512 : 1024, lowPower ? 512 : 1024);
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 24;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.00025;
    scene.add(sun);
    const coolFill = new THREE.DirectionalLight(0x8ed5f0, 1.6);
    coolFill.position.set(16, 10, -16);
    scene.add(coolFill);

    const world = new THREE.Group();
    scene.add(world);
    const building = new THREE.Group();
    world.add(building);

    const concrete = new THREE.MeshStandardMaterial({color:0xcbd5d3, roughness:0.42, metalness:0.23});
    const edgeConcrete = new THREE.MeshStandardMaterial({color:0xf1eee3, roughness:0.32, metalness:0.18});
    const darkConcrete = new THREE.MeshStandardMaterial({color:0x34464a, roughness:0.65, metalness:0.35});
    const glass = new THREE.MeshPhysicalMaterial({color:0x173b4d, roughness:0.16, metalness:0.62, transparent:true, opacity:0.91, clearcoat:1, clearcoatRoughness:0.12});
    const bronze = new THREE.MeshStandardMaterial({color:0x986a38, roughness:0.26, metalness:0.78});
    const warmGlass = new THREE.MeshBasicMaterial({color:0xffbb68});
    const coolGlass = new THREE.MeshBasicMaterial({color:0x4d99b8});
    const darkGlass = new THREE.MeshBasicMaterial({color:0x183b4d});
    const groundMat = new THREE.MeshStandardMaterial({color:0x52696b, roughness:0.9, metalness:0.05});
    const goldLine = new THREE.MeshBasicMaterial({color:0xe5bd79, transparent:true, opacity:0.8});

    function addBox(parent, w, h, d, material, x, y, z, cast=true, receive=true) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
      mesh.position.set(x,y,z);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      return mesh;
    }

    function makeFloorPlate(width, depth, projection, y, material, curve) {
      const s = new THREE.Shape();
      s.moveTo(-width/2, -depth/2 + 0.45);
      s.lineTo(-width/2 + 0.25, -depth/2 + 0.12);
      s.quadraticCurveTo(-width/2 + width*0.25, -depth/2 - projection*0.38, 0, -depth/2 - projection);
      s.quadraticCurveTo(width/2 - width*0.24, -depth/2 - projection*0.42, width/2, -depth/2 + 0.12);
      s.lineTo(width/2, depth/2);
      s.lineTo(-width/2, depth/2);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, {depth:0.2, bevelEnabled:true, bevelSegments:2, steps:1, bevelSize:0.045, bevelThickness:0.045});
      g.rotateX(-Math.PI/2);
      const plate = new THREE.Mesh(g, material);
      plate.position.y = y;
      plate.castShadow = true;
      plate.receiveShadow = true;
      building.add(plate);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({color:0x9daead, transparent:true, opacity:0.24}));
      edge.position.copy(plate.position);
      building.add(edge);
      return plate;
    }

    // Main podium and glazed entrance hall.
    addBox(building, 13.6, 2.2, 9.6, darkConcrete, 0, 1.35, 0);
    addBox(building, 13.25, 1.86, 9.25, glass, 0, 1.48, 0, false, true);
    addBox(building, 13.9, 0.26, 9.95, edgeConcrete, 0, 2.52, 0);
    addBox(building, 13.85, 0.16, 10.05, bronze, 0, 2.68, 0, false, false);

    // Entrance mullions and a warm-lit lobby.
    for (let x=-5.9; x<=5.9; x+=1.18) {
      addBox(building, 0.055, 1.65, 0.1, bronze, x, 1.45, 4.84, false, false);
    }
    addBox(building, 1.65, 1.25, 0.05, warmGlass, -1.9, 1.45, 4.91, false, false);
    addBox(building, 2.2, 1.25, 0.05, warmGlass, 1.8, 1.45, 4.91, false, false);

    // The central tower: fifteen stacked curved balcony plates and continuous glazing.
    const floors = 15;
    const floorStep = 0.78;
    const widthAt = floor => 11.25 - floor*0.045;
    const depthAt = floor => 6.9 - floor*0.012;
    addBox(building, 4.05, floors*floorStep, 5.8, darkConcrete, 0, 2.78 + floors*floorStep/2, -0.1);
    addBox(building, 10.75, floors*floorStep - 0.38, 0.1, glass, 0, 2.85 + floors*floorStep/2, 3.32, false, false);
    addBox(building, 0.28, floors*floorStep, 6.4, concrete, -5.2, 2.85 + floors*floorStep/2, -0.1, true, false);
    addBox(building, 0.28, floors*floorStep, 6.4, concrete, 5.2, 2.85 + floors*floorStep/2, -0.1, true, false);

    const windowGeometry = new THREE.BoxGeometry(0.48, 0.5, 0.055);
    const windowCount = floors*16;
    const panes = new THREE.InstancedMesh(windowGeometry, new THREE.MeshBasicMaterial({color:0xffffff}), windowCount);
    const dummy = new THREE.Object3D();
    const paneColors = [new THREE.Color(0xffc47a),new THREE.Color(0xf8a75e),new THREE.Color(0x4c91ad),new THREE.Color(0x254b5c)];
    let paneIndex = 0;
    for (let level=0; level<floors; level++) {
      const y = 2.86 + level*floorStep + floorStep*0.5;
      const w = widthAt(level);
      for (let col=0; col<16; col++) {
        const x = -w/2 + 0.43 + col*((w-0.86)/15);
        dummy.position.set(x,y,3.38);
        dummy.scale.set(1,1,1);
        dummy.updateMatrix();
        panes.setMatrixAt(paneIndex,dummy.matrix);
        const warm = ((level*17 + col*7 + 3) % 9) < 4;
        panes.setColorAt(paneIndex,paneColors[warm ? ((level+col)%2) : 2 + ((level+col)%2)]);
        paneIndex++;
      }
    }
    panes.instanceMatrix.needsUpdate = true;
    building.add(panes);

    // Layered floor plates make the tower's balcony profile visible from the camera.
    for (let level=0; level<floors; level++) {
      const y = 2.78 + level*floorStep;
      const w = widthAt(level);
      const d = depthAt(level);
      const projection = 0.62 + (level%3)*0.08;
      makeFloorPlate(w,d,projection,y,level%3===0 ? edgeConcrete : concrete,projection);
      if (level < floors-1) {
        addBox(building,0.045,0.64,0.055,bronze,-w/2+0.36,y+0.43,3.33,false,false);
        addBox(building,0.045,0.64,0.055,bronze,w/2-0.36,y+0.43,3.33,false,false);
      }
    }

    // Slim vertical fins and roof crown.
    for (let x=-4.8; x<=4.81; x+=2.4) {
      addBox(building,0.07,floors*floorStep,0.13,bronze,x,2.8+floors*floorStep/2,3.48,false,false);
    }
    makeFloorPlate(10.7,6.8,0.4,2.78+floors*floorStep,edgeConcrete,0.4);
    addBox(building,7.4,0.26,4.5,darkConcrete,0,2.78+floors*floorStep+0.44,0,false,false);

    // Sky terraces, fine railings, and accent lights.
    for (let level=1; level<floors; level+=3) {
      const y = 2.95 + level*floorStep;
      addBox(building,10.1,0.035,0.035,goldLine,0,y,4.14,false,false);
    }

    // Ground plane, approach road, pathways and subtle site-grid.
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180),groundMat);
    ground.rotation.x=-Math.PI/2;
    ground.position.y=-0.14;
    ground.receiveShadow=true;
    world.add(ground);
    const road = addBox(world,38,0.08,7,darkConcrete,0,-0.035,11,false,true);
    const walkway = addBox(world,30,0.07,3,edgeConcrete,0,0.005,7.1,false,true);
    const grid = new THREE.GridHelper(130,52,0x9ec5c0,0x89aeb1);
    grid.position.y=-0.07;
    grid.material.transparent=true;
    grid.material.opacity=0.12;
    world.add(grid);

    // Abstract neighbouring campus blocks at low height to establish scale.
    for (let i=0;i<7;i++) {
      const x = (i-3)*5.4;
      if (Math.abs(x)<7.5) continue;
      const h = 1.8 + (i%3)*0.65;
      const block = addBox(world,3.6,h,4.1,new THREE.MeshStandardMaterial({color:0x405b5e,roughness:0.8}),x,h/2,-8.5,false,true);
      addBox(world,3.7,0.12,4.2,edgeConcrete,x,h+0.05,-8.5,false,false);
    }

    // Low-poly landscaping trees.
    const trunkMat = new THREE.MeshStandardMaterial({color:0x6d5940,roughness:1});
    const leafMats = [
      new THREE.MeshStandardMaterial({color:0x315d49,roughness:0.9}),
      new THREE.MeshStandardMaterial({color:0x477d5a,roughness:0.9}),
      new THREE.MeshStandardMaterial({color:0x244d3e,roughness:0.9})
    ];
    function addTree(x,z,scale) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08*scale,0.14*scale,1.15*scale,7),trunkMat);
      trunk.position.set(x,0.55*scale,z);
      trunk.castShadow=true;
      world.add(trunk);
      for (let n=0;n<3;n++) {
        const crown = new THREE.Mesh(new THREE.IcosahedronGeometry((0.55+n*0.09)*scale,1),leafMats[n]);
        crown.position.set(x+(n-1)*0.12*scale,1.2*scale+n*0.32*scale,z);
        crown.castShadow=true;
        world.add(crown);
      }
    }
    [[-9,8,1.25],[-12,-1,1.6],[10,8,1.25],[13,-2,1.5],[-7,-10,1],[8,-11,1.1]].forEach(p=>addTree(p[0],p[1],p[2]));

    // A thin architectural orbit: it rotates independently around the building.
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(9.2,0.025,8,160),new THREE.MeshBasicMaterial({color:0xf1d29b,transparent:true,opacity:0.62}));
    orbit.rotation.x=Math.PI/2.35;
    orbit.position.y=7.2;
    building.add(orbit);
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(10.6,0.012,6,140),new THREE.MeshBasicMaterial({color:0x9de2ed,transparent:true,opacity:0.35}));
    orbit2.rotation.set(1.06,0.2,0.4);
    orbit2.position.y=6.3;
    building.add(orbit2);

    // Floating light-points create a subtle sense of air, scale and movement.
    const particleCount = lowPower ? 65 : 190;
    const particlePositions = new Float32Array(particleCount*3);
    const particlePhases = new Float32Array(particleCount);
    for (let i=0;i<particleCount;i++) {
      particlePositions[i*3]=(Math.random()-0.5)*37;
      particlePositions[i*3+1]=Math.random()*19;
      particlePositions[i*3+2]=(Math.random()-0.5)*25;
      particlePhases[i]=Math.random()*Math.PI*2;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position",new THREE.BufferAttribute(particlePositions,3));
    const particleMaterial = new THREE.PointsMaterial({color:0xffdca0,size:0.065,transparent:true,opacity:0.6,sizeAttenuation:true});
    const particles = new THREE.Points(particleGeometry,particleMaterial);
    world.add(particles);

    const pointer = {x:0,y:0,down:false,lastX:0,drag:0};
    const cameraPointer = {x:0,y:0};
    let scrollProgress = 0;
    let raf = 0;
    let lastRender = 0;
    let visible = true;
    let destroyed = false;
    const clock = new THREE.Clock();

    function onPointerMove(event) {
      const rect=stage.getBoundingClientRect();
      const x=((event.clientX-rect.left)/rect.width)*2-1;
      const y=((event.clientY-rect.top)/rect.height)*2-1;
      cameraPointer.x=x;
      cameraPointer.y=y;
      if (pointer.down) {
        const dx=event.clientX-pointer.lastX;
        pointer.lastX=event.clientX;
        pointer.drag+=dx*0.006;
      }
    }
    function onPointerDown(event) {
      pointer.down=true;
      pointer.lastX=event.clientX;
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("is-dragging");
    }
    function onPointerUp() {
      pointer.down=false;
      canvas.classList.remove("is-dragging");
    }
    function onScroll() {
      const rect=stage.getBoundingClientRect();
      const h=window.innerHeight||800;
      scrollProgress=THREE.MathUtils.clamp((h-rect.top)/(h+rect.height),0,1);
    }
    function resize() {
      if (!stage.isConnected) return;
      const w=Math.max(1,stage.clientWidth);
      const h=Math.max(1,stage.clientHeight);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,lowPower?1.1:1.6));
      renderer.setSize(w,h,false);
    }
    function renderFrame(now=0) {
      if (destroyed) return;
      raf=requestAnimationFrame(renderFrame);
      if (!visible || document.hidden) return;
      if (lowPower && now-lastRender < 1000/30) return;
      lastRender=now;
      const t=clock.getElapsedTime();
      const motion=reducedMotion?0:1;
      const targetY=pointer.drag+(cameraPointer.x*0.12)+(Math.sin(t*0.18)*0.08*motion);
      building.rotation.y += (targetY-building.rotation.y)*0.035;
      building.rotation.x += ((-0.018+cameraPointer.y*0.025*motion)-building.rotation.x)*0.03;
      building.position.y = Math.sin(t*0.65)*0.055*motion;
      orbit.rotation.z += 0.0008*motion;
      orbit2.rotation.y -= 0.00055*motion;
      particles.rotation.y += 0.00028*motion;
      camera.position.x += ((21+cameraPointer.x*0.9)-camera.position.x)*0.025;
      camera.position.y += ((12.8+scrollProgress*1.2-cameraPointer.y*0.35)-camera.position.y)*0.025;
      camera.position.z += ((25-scrollProgress*1.2)-camera.position.z)*0.02;
      camera.lookAt(0,6.5+scrollProgress*0.55,0);
      renderer.render(scene,camera);
    }
    function cleanup() {
      destroyed=true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize",resize);
      window.removeEventListener("scroll",onScroll);
      canvas.removeEventListener("pointermove",onPointerMove);
      canvas.removeEventListener("pointerdown",onPointerDown);
      canvas.removeEventListener("pointerup",onPointerUp);
      canvas.removeEventListener("pointercancel",onPointerUp);
      renderer.dispose();
      scene.traverse(obj=>{
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m=>m.dispose());
          else obj.material.dispose();
        }
      });
    }

    canvas.addEventListener("pointermove",onPointerMove);
    canvas.addEventListener("pointerdown",onPointerDown);
    canvas.addEventListener("pointerup",onPointerUp);
    canvas.addEventListener("pointercancel",onPointerUp);
    window.addEventListener("resize",resize,{passive:true});
    window.addEventListener("scroll",onScroll,{passive:true});
    let io=null;
    if ("IntersectionObserver" in window) {
      io=new IntersectionObserver(entries=>{
        visible=entries.some(e=>e.isIntersecting);
      },{threshold:0.01});
      io.observe(stage);
    }
    const baseCleanup=cleanup;
    cleanup=()=>{
      if (io) io.disconnect();
      baseCleanup();
    };
    resize();
    onScroll();
    stage.classList.add("webgl-ready");
    renderFrame();
    activeScene={stage,destroy:cleanup};
  }

  function disconnectScene() {
    if (activeScene) {
      activeScene.destroy();
      activeScene=null;
    }
  }

  function pageChanged(event) {
    if (event && event.detail && event.detail.page==="home") {
      requestAnimationFrame(mountScene);
      observeRevealElements();
    } else {
      disconnectScene();
    }
  }

  function observeRevealElements() {
    const elements=document.querySelectorAll("#pageContent [data-reveal]");
    if (!elements.length) return;
    if (!("IntersectionObserver" in window)) {
      elements.forEach(el=>el.classList.add("is-visible"));
      return;
    }
    const io=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },{threshold:0.12});
    elements.forEach(el=>io.observe(el));
  }

  function addCardDepth() {
    if (window.matchMedia("(hover: none)").matches || reducedMotion) return;
    document.querySelectorAll("#pageContent .explore-card").forEach(card=>{
      card.addEventListener("pointermove",event=>{
        const r=card.getBoundingClientRect();
        const px=(event.clientX-r.left)/r.width;
        const py=(event.clientY-r.top)/r.height;
        const rx=(0.5-py)*5.5;
        const ry=(px-0.5)*7;
        card.style.transform="perspective(900px) rotateX("+rx+"deg) rotateY("+ry+"deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave",()=>{card.style.transform="";});
    });
  }

  function revealAndPolish() {
    observeRevealElements();
    addCardDepth();
    document.querySelectorAll("[data-count]").forEach(el=>{
      const target=Number(el.getAttribute("data-count"));
      if (!Number.isFinite(target)) return;
      if (reducedMotion) {
        el.textContent=String(target);
        return;
      }
      const start=performance.now();
      const duration=1100;
      function step(now) {
        const p=Math.min(1,(now-start)/duration);
        const eased=1-Math.pow(1-p,3);
        el.textContent=String(Math.round(target*eased));
        if (p<1 && el.isConnected) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  window.addEventListener("futo:page-rendered",pageChanged);
  if (document.readyState==="loading") {
    document.addEventListener("DOMContentLoaded",()=>pageChanged({detail:{page:location.hash.slice(1)||"home"}}),{once:true});
  } else {
    pageChanged({detail:{page:location.hash.slice(1)||"home"}});
  }
  window.addEventListener("futo:page-rendered",()=>{if (location.hash===""||location.hash==="#home") revealAndPolish();});
  window.addEventListener("pageshow",()=>{if (location.hash===""||location.hash==="#home") revealAndPolish();});
})();
