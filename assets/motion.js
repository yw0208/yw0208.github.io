// A small articulated character for the homepage. Coordinates are Y-up, facing +Z.
(() => {
  const stage = document.querySelector('.motion');
  const canvas = stage.querySelector('canvas');
  if (!window.THREE) return;
  const T = THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return; // Keep the rendered still when WebGL is unavailable.
  }
  const { PI, sin, cos, pow, abs, sign, min, max } = Math;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, .1, 60);
  camera.position.set(0, 3.57, 11);
  camera.lookAt(0, 1.48, 0);

  function add(parent, obj, x = 0, y = 0, z = 0) {
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const group = (parent, ...pos) => add(parent, new T.Group(), ...pos);
  const mesh = (parent, geo, mat, ...pos) => add(parent, new T.Mesh(geo, mat), ...pos);
  scene.add(new T.HemisphereLight(0xfffdfa, 0xb4b7c3, 1.48));
  add(scene, new T.DirectionalLight(0xfffaf1, 2.15), -4, 6, 3);
  add(scene, new T.DirectionalLight(0xeef4ff, 1.8), 2, 3, -4);
  add(scene, new T.DirectionalLight(0xfff8ef, .32), 3, 0, 3);
  const enamel = (color, gloss = 35, specular = 0x333333) =>
    new T.MeshPhongMaterial({ color, shininess: gloss, specular });
  const shell = enamel(0xe7e8e6, 42, 0x45484a);
  const edge = enamel(0x9c9fa2, 45);
  const alloy = enamel(0x50545b, 60, 0x626568);
  const black = enamel(0x191c21, 18, 0x191b1d);
  const rubber = enamel(0x0b0d11, 10, 0x0d0d0d);
  const orange = enamel(0xff5016, 48, 0x353535);
  const light = new T.MeshBasicMaterial({ color: 0xff6328 });
  const lens = enamel(0x090d13, 55, 0x3d4249);


  // Smooth superelliptic cross-sections give each shell its own taper and fillet.
  // Rows specify height, half-width, half-depth and optional forward offset.
  function body(parent, mat, rings, exponent = .76, ...pos) {
    const points = [], faces = [], n = 40;
    const power = a => sign(a) * pow(abs(a), exponent);
    rings.forEach(([y, x, z, offset = 0], j) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * 2 * PI;
        points.push(x * power(sin(a)), y, z * power(cos(a)) + offset);
        if (j === 0) continue;
        const u = (j - 1) * n + i, v = (j - 1) * n + (i + 1) % n;
        faces.push(u, v, u + n, v, v + n, u + n);
      }
    });
    const top = (rings.length - 1) * n;
    for (let i = 1; i < n - 1; i++) faces.push(0, i + 1, i, top, top + i, top + i + 1);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return mesh(parent, geo, mat, ...pos);
  }
  const sphere = new T.SphereGeometry(1, 32, 20);
  function oval(parent, mat, x, y, z, w, h, d) {
    const part = mesh(parent, sphere, mat, x, y, z);
    part.scale.set(w, h, d);
    return part;
  }
  const cylinder = new T.CylinderGeometry(1, 1, 1, 32);
  function wheel(parent, mat, x, y, z, r, h, axis = 'y') {
    const part = mesh(parent, cylinder, mat, x, y, z);
    part.scale.set(r, h, r);
    if (axis === 'x') part.rotation.z = PI / 2;
    if (axis === 'z') part.rotation.x = PI / 2;
    return part;
  }
  function bearing(parent, side, width, r, accent = false) {
    wheel(parent, black, 0, 0, 0, r, width * 2, 'x');
    wheel(parent, alloy, -side * width, 0, 0, r * .77, .014, 'x');
    wheel(parent, rubber, -side * (width + .008), 0, 0, r * .54, .012, 'x');
    wheel(parent, edge, -side * (width + .015), 0, 0, r * .23, .009, 'x');
    wheel(parent, alloy, side * width, 0, 0, r * .87, .014, 'x');
    wheel(parent, rubber, side * (width + .009), 0, 0, r * .72, .014, 'x');
    wheel(parent, accent ? orange : edge, side * (width + .017), 0, 0, r * .58, .012, 'x');
    wheel(parent, black, side * (width + .023), 0, 0, r * .32, .014, 'x');
  }
  const base = group(scene);
  const hips = group(base);
  const spine = group(hips);
  body(hips, black, [[-.105,.124,.11],[-.06,.25,.158],[.09,.24,.163],[.13,.19,.15]]);
  body(hips, shell, [[-.115,.08,.145],[-.086,.124,.196],[-.021,.233,.212],[.08,.301,.212],[.13,.284,.207],[.135,.263,.193]]);
  body(hips, alloy, [[.07,.302,.214],[.08,.303,.214]]);
  wheel(spine, rubber, 0, .24, 0, .189, .25);
  for (let i = 0; i < 4; i++) wheel(spine, alloy, 0, .16 + i*.048, 0, .201 + i*.005, .022);
  body(spine, black, [[.29,.215,.18],[.346,.224,.191],[.65,.321,.204],[.87,.29,.187]]);
  body(spine, shell, [
    [.344,.232,.197],[.355,.25,.215],[.466,.305,.237,.016],[.647,.375,.255,.021],
    [.769,.394,.233,.01],[.837,.365,.211],[.91,.206,.164],[.923,.144,.14]
  ]);
  body(spine, alloy, [[.467,.306,.239,.016],[.48,.312,.24,.017]]);
  wheel(spine, rubber, 0, .96, 0, .139, .17);
  wheel(spine, edge, 0, .954, 0, .145, .036);
  // Instrument panel on the sternum.
  const panel = group(spine, 0, .735, .261);
  panel.rotation.x = -.24;
  body(panel, black, [[-.037,.088,.014],[-.029,.11,.019],[.025,.11,.019],[.037,.087,.014]],.62);
  wheel(panel, light, -.071, 0, .019, .012, .01, 'z');
  for (let i = 0; i < 3; i++) wheel(panel, edge, .023+i*.022, 0, .019, .0065, .008,'z');
  const head = group(spine, 0, 1.042, .012);
  body(head,shell,[
    [-.011,.187,.157],[.011,.25,.201],[.098,.316,.267],[.19,.352,.293],
    [.335,.362,.307],[.417,.349,.294],[.488,.295,.25],[.532,.197,.174],[.546,.075,.082]
  ],.8);
  body(head, rubber, [
    [.046,.18,.10,.107],[.076,.253,.16,.097],[.145,.315,.194,.113],
    [.291,.335,.232,.105],[.379,.325,.242,.087],[.416,.273,.209,.102],[.427,.216,.191,.102]
  ],.68);
  body(head, lens, [
    [.073,.15,.106,.129],[.094,.248,.155,.117],[.149,.301,.209,.116],
    [.293,.331,.241,.114],[.366,.305,.219,.125],[.403,.235,.167,.143]
  ],.66);
  const eyes = [];
  for (const s of [-1,1]) {
    const ear = group(head,s*.344,.25,-.023);
    bearing(ear,s,.038,.116,true);
    const eye = group(head, s*.124, .24, .347);
    eye.rotation.y = s*.13;
    body(eye, light, [[-.055,.007,.003],[-.051,.018,.008],[-.034,.024,.011],[.034,.024,.011],[.051,.018,.008],[.055,.007,.003]],1);
    eyes.push(eye);
  }
  const limbs = [];
  for (const s of [-1,1]) {
    const arm = group(spine, s*.437, .757);
    oval(arm, black,0,0,0,.149,.154,.158);
    body(arm,shell,[[-.064,.159,.167],[.045,.168,.172],[.103,.143,.155],[.151,.092,.109],[.163,.05,.06]],.9);
    wheel(arm, orange,0,-.082,0,.154,.036);
    wheel(arm, rubber,0,-.207,0,.101,.266);
    body(arm,shell,[[-.406,.081,.087],[-.381,.107,.112],[-.25,.123,.121],[-.155,.112,.113]],.8);
    const elbow = group(arm, 0, -.465);
    bearing(elbow,s,.094,.109);
    wheel(elbow, black, 0, -.147, 0, .079, .158);
    body(elbow,shell,[[-.406,.071,.077],[-.364,.087,.092],[-.206,.117,.125],[-.143,.11,.109],[-.12,.079,.084]]);
    wheel(elbow,alloy,0,-.408,0,.079,.037);
    const hand = group(elbow, 0, -.449);
    oval(hand, rubber, 0, 0, 0, .069,.069,.069);
    body(hand,black,[[-.161,.087,.049],[-.126,.094,.057],[-.05,.08,.052],[-.026,.058,.044]]);
    oval(hand, shell,0,-.095,-.037,.088,.08,.036);
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const finger = group(hand, s*(i-1.5)*.045,-.148);
      const len = [.142,.163,.155,.12][i];
      finger.rotation.z=s*(i-1.5)*.091;
      oval(finger,alloy,0,-len*.24,0,.021,len*.34,.023);
      oval(finger,rubber,0,-len*.75,.007,.019,len*.33,.02);
      fingers.push(finger);
    }
    oval(hand, black, -s*.096, -.114, .025, .031, .07, .033).rotation.z = -s*.7;
    oval(hand, alloy, -s*.143, -.172, .032, .026, .05, .026).rotation.z = -s*.45;
    const leg = group(hips,s*.194);
    oval(leg, rubber,0,-.061,0,.149,.157,.153);
    wheel(leg,alloy,0,-.179,0,.123,.146);
    wheel(leg,black,s*.146,-.066,0,.078,.014,'x');
    wheel(leg,edge,s*.154,-.066,0,.049,.014,'x');
    body(leg,shell,[[-.568,.096,.107,.01],[-.538,.123,.135,.009],[-.36,.138,.16],[-.206,.16,.172],[-.154,.144,.151],[-.14,.105,.117]]);
    wheel(leg,black,0,-.55,0,.10,.155);
    const knee = group(leg,0,-.659);
    bearing(knee,s,.122,.141,true);
    oval(knee,black,0,-.083,.046,.106,.136,.084);
    body(knee,shell,[[-.576,.082,.095],[-.515,.093,.107],[-.29,.128,.148,-.018],[-.174,.135,.137],[-.118,.118,.124]]);
    wheel(knee, alloy,0,-.569,0,.094,.053);
    wheel(knee, rubber,0,-.606,0,.083,.045);
    const foot = group(knee,0,-.646);
    bearing(foot,s,.093,.088);
    body(foot, rubber,[[-.17,.117,.2,.067],[-.154,.129,.216,.067],[-.121,.129,.223,.067],[-.111,.119,.207,.067]],.57);
    body(foot, shell,[[-.115,.13,.222,.067],[-.076,.131,.219,.067],[-.047,.124,.195,.055],[.002,.1,.119,-.001]],.67);
    limbs.push({s,arm,elbow,hand,fingers,leg,knee,foot});
  }
  // Ground markings and contact shadows are textured planes, all in world space.
  function surface(size, pixels, paint) {
    const texture = document.createElement('canvas');
    texture.width = texture.height = pixels;
    const ctx = texture.getContext('2d');
    ctx.translate(pixels/2,pixels/2);
    ctx.scale(pixels/size,pixels/size);
    paint(ctx);
    const map = new T.CanvasTexture(texture);
    map.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy());
    map.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    const plane = mesh(base,new T.PlaneGeometry(size,size),mat);
    plane.rotation.x = -PI/2;
    return plane;
  }
  surface(5, 1536, c => {
    c.lineWidth=.006;
    c.strokeStyle='#d3d6d5';
    for (let i=-8; i<=8; i++) {
      c.beginPath();
      c.moveTo(-2.5,i*.3); c.lineTo(2.5,i*.3);
      c.moveTo(i*.3,-2.5); c.lineTo(i*.3,2.5); c.stroke();
    }
    c.globalCompositeOperation='destination-in';
    const fade=c.createRadialGradient(0,0,.1,0,0,2.43);
    fade.addColorStop(0,'#000c'); fade.addColorStop(1,'#0000');
    c.fillStyle=fade; c.fillRect(-2.5,-2.5,5,5);
    c.globalCompositeOperation='source-over';
    c.fillStyle='#fcfcfab3';
    c.strokeStyle='#b2b5b6'; c.lineWidth=.009;
    c.beginPath(); c.arc(0,0,1.24,0,2*PI); c.fill(); c.stroke();
    c.lineWidth=.028; c.strokeStyle='#ff6328';
    c.beginPath(); c.arc(0,0,1.24,1.28,1.84); c.stroke();
    for(let i=0;i<72;i++) {
      c.lineWidth=i%6 ? .006 : .013;
      c.strokeStyle=i%6 ? '#b1b5b8' : '#787a7c';
      c.beginPath(); c.moveTo(0,1.19); c.lineTo(0,i%6 ? 1.16:1.10); c.stroke();
      c.rotate(PI/36);
    }
  });
  function shadow(x,z,w,d,opacity) {
    const plane = surface(2,128,c => {
      const grad=c.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'#151821'); grad.addColorStop(.5,'#15182160'); grad.addColorStop(1,'#15182100');
      c.fillStyle=grad; c.fillRect(-1,-1,2,2);
    });
    plane.scale.set(w,d,1);
    plane.material.opacity=opacity;
    plane.position.set(x,.002,z);
    plane.renderOrder=1;
    return plane;
  }
  shadow(.14,-.09,1.02,.58,.21);
  shadow(.52,-.43,.89,.38,.105).rotation.z=.55;
  limbs.forEach(part => { part.shadow=shadow(part.s*.23,0,.255,.401,.7); });

  const buttons = stage.querySelectorAll('[data-motion]');
  const playback = stage.querySelector('.playback');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const front = -.46;
  let yaw = front, mode = 'wave', running = !reduce.matches;
  let time = .35, phase = .55, amount = 0, sprint = 0;
  function pose(dt) {
    const smooth = 1 - Math.exp(-dt*7);
    amount += ((mode === 'wave' ? 0 : 1) - amount)*smooth;
    sprint += ((mode === 'run' ? 1 : 0) - sprint)*smooth;
    phase += dt * (5.1 + 3.1*sprint);
    time += dt;
    const idle = 1-amount, breath = sin(2.3*time), step = sin(phase);
    base.rotation.y = yaw;
    hips.position.y = 1.451 - amount*.065 + step*step*(.047*amount+.092*sprint);
    hips.position.x = .04*step*amount;
    spine.rotation.set(.028+.088*sprint + amount*.05, -.16*amount*cos(phase) + .06*idle, .026*idle - .045*step*amount);
    head.rotation.set(-.04+.027*breath-.06*sprint, idle*(.23 + .115*sin(1.7*time)), idle*(-.07+.035*breath));
    eyes.forEach(eye => { eye.scale.y = max(.075,min(1,abs((time+1)%4.2-.12)*13)); });

    for (const {s,arm,elbow,hand,fingers,leg,knee,foot,shadow} of limbs) {
      const swing = -s*step;
      const z = s*cos(phase)*(.365*amount+.246*sprint);
      const lift = max(0,swing)*(.135*amount+.285*sprint);
      const dy = hips.position.y - .17 - lift;
      // Solve the knee angle from the ankle target, with both feet flat at rest.
      const bend = Math.acos(min(1,max(-1,(dy*dy+z*z-.659**2-.646**2)/(2*.659*.646))));
      leg.rotation.set(-Math.atan2(z,dy)-bend*.495, s*.1*idle, s*(.055*idle+.018));
      knee.rotation.x = bend;
      foot.rotation.set(-leg.rotation.x-bend+lift*.8, s*.06*idle, -leg.rotation.z);
      shadow.position.x = hips.position.x+s*(.224+.058*idle);
      shadow.position.z = z+.06;
      shadow.material.opacity = .66 * Math.exp(-lift*8);
      const wave = s > 0 ? idle : 0;
      const twist = .26*sin(time*4.1)+.06*sin(time*7.8);
      arm.rotation.set(-.045*idle+s*cos(phase-.22)*(.56*amount+.35*sprint),0,
        s*(.158 + .019*breath + wave*.913));
      elbow.rotation.set(-.195-.40*amount-.67*sprint,0,wave*(1.85+twist));
      hand.rotation.set(-.084, s*(1-wave)*.98, wave*(.10+twist*.51));
      fingers.forEach(f => { f.rotation.x = -.2*(1-wave)-.68*sprint; });
    }
  }
  function render() { renderer.render(scene,camera); }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const height = max(3.68, 3.1*h/w);
    camera.top = height/2;
    camera.bottom = -camera.top;
    camera.right = camera.top*w/h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(min(max(devicePixelRatio,1.35),2));
    renderer.setSize(w,h,false);
    render();
  }
  let visible = false, frame, previous;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now-previous < 1000/45) return;
    pose(min(.08,(now-previous)/1000));
    previous=now;
    render();
  }
  function sync() {
    cancelAnimationFrame(frame);
    playback.classList.toggle('playing',running);
    playback.setAttribute('aria-label', running
      ? siteLanguage.text('Pause motion', '暂停动作')
      : siteLanguage.text('Play motion', '播放动作'));
    if (visible && running && !document.hidden) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    mode=button.dataset.motion;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    if (!running) {
      amount = mode === 'wave' ? 0 : 1;
      sprint = mode === 'run' ? 1 : 0;
      phase=.48;
      pose(0);
      render();
    }
  }));
  playback.addEventListener('click', () => { running=!running; sync(); });
  reduce.addEventListener('change', () => { running=!reduce.matches; sync(); });
  document.addEventListener('visibilitychange',sync);
  siteLanguage.onChange(sync);
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; sync(); }).observe(stage);
  let drag;
  function rotate(angle) { base.rotation.y = yaw = angle; render(); }
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {angle:yaw,x:e.clientX};
  });
  canvas.addEventListener('pointermove', e => {
    if (drag && e.isPrimary) rotate(drag.angle+(e.clientX-drag.x)*.014);
  });
  canvas.addEventListener('lostpointercapture', () => { drag=null; });
  canvas.addEventListener('dblclick', () => rotate(front));
  canvas.addEventListener('keydown', e => {
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      rotate(yaw + (e.key==='ArrowLeft' ? -.24 : .24));
    }
    if (e.key==='Home') rotate(front);
  });
  pose(0);
  resize();
  stage.classList.add('ready');
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener('webglcontextlost', () => { running=false; sync(); stage.classList.remove('ready'); });
  canvas.addEventListener('webglcontextrestored', () => { resize(); stage.classList.add('ready'); });
})();
