s=open('gemini.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
def block(a,b,new):
    global s; i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]

# personaje
block("  // === ARTICULATED DEKU ===","  // Full Cowl Aura Ring","""  // === DEKU (modelo real) ===
  const deku = new THREE.Group();
  let hero = null;
  window.createImageBitmap = undefined;
  const bin = Uint8Array.from(atob(window.DEKU_MODEL), c => c.charCodeAt(0));
  new THREE.GLTFLoader().parse(bin.buffer, '', (g) => {
    hero = createDeku(g); deku.add(hero.group);
    const b = document.getElementById('play-btn'); b.disabled = false; b.textContent = '¡PLUS ULTRA! — JUGAR';
    window.__ready = true;
  }, () => { document.getElementById('play-btn').textContent = 'No se pudo cargar el modelo'; });

""")
rep("new THREE.RingGeometry(1.1, 1.35, 24)","new THREE.RingGeometry(0.6, 0.72, 32)")
rep("auraRing.position.y = 0.15;","auraRing.position.y = 0.06;")
rep('<button id="play-btn">¡PLUS ULTRA! — JUGAR</button>','<button id="play-btn" disabled>Cargando a Deku…</button>')

# Campus de la Academia U.A. (ua.js)
block("  // U.A.-inspired Main Landmark", "  // City Skyscrapers", open('ua.js', encoding='utf-8').read())
rep("if ((gx === 25 && gz === 25) || (gx === -75 && gz === -75) || (gx === -25 && gz === -25)) continue;",
    "if ((gx === 25 && gz === 25) || (gx <= -75 && gz <= -75) || (gx === -25 && gz === -25)) continue;")
rep("      // Blackwhip visual", """      // El portal se mantiene visible y animado; la entrada se gestiona en keydown.
      if (state.inUAInterior) {
        window.uaPortal.visible = false;
      } else {
        window.uaPortal.visible = true;
        window.uaPortal.rotation.y += dt * 0.35;
        window.uaPortal.children[0].material.opacity = 0.72 + Math.sin(performance.now() * 0.004) * 0.2;
        window.uaPortal.children[1].material.opacity = 0.12 + Math.sin(performance.now() * 0.003) * 0.06;
      }

      // Blackwhip visual""")
rep("    // Civilians\n", """    mmCtx.strokeStyle = '#facc15'; mmCtx.strokeRect(cx - 132 * scale, cy - 132 * scale, 76 * scale, 76 * scale);
    mmCtx.fillStyle = '#facc15'; mmCtx.font = 'bold 10px sans-serif'; mmCtx.fillText('U.A.', cx - 102 * scale, cy - 70 * scale);
    // Civilians\n""")

rep("bridge.position.set(0, 10, -50); bridge.castShadow = true; scene.add(bridge);","""bridge.position.set(0, 10, -50); bridge.castShadow = true; scene.add(bridge);
  const solids = () => [...buildings, { x: 0, z: -50, w: 100, d: 10, h: 10.75, base: 9.25 }, { x: 25, z: 25, w: 8, d: 8, h: 1.4 },
    ...crates.filter(c => c.alive).map(c => ({ x: c.mesh.position.x, z: c.mesh.position.z, w: 2, d: 2, h: 2 }))];""")

rep("    whipTarget: null,\n    whipVisualTimer: 0\n","""    whipTarget: null,
    whipVisualTimer: 0,
    camDist: 5.5, walk: false, crouch: false, jumps: 0, flipT: 1, land: 0, act: null, pull: null
""")

# choques y ayudas
rep("  // === INPUT ===","""  // === CHOQUES ===
  const R = 0.35, H = 1.7;
  function collide(prev) {
    const p = deku.position; let floor = 0;
    for (const b of solids()) {
      const hx = b.w / 2 + R, hz = b.d / 2 + R, base = b.base || 0;
      if (Math.abs(p.x - b.x) >= hx || Math.abs(p.z - b.z) >= hz) continue;
      if (prev.y >= b.h - 0.45) { floor = Math.max(floor, b.h); continue; }
      if (prev.y + H <= base + 0.05) { if (p.y + H > base) { p.y = base - H; state.vel.y = Math.min(0, state.vel.y); } continue; }
      if (p.y + H <= base) continue;
      const ox = Math.abs(prev.x - b.x) >= hx - 0.001, oz = Math.abs(prev.z - b.z) >= hz - 0.001;
      if (ox || (!oz && hx - Math.abs(p.x - b.x) < hz - Math.abs(p.z - b.z))) { p.x = b.x + Math.sign(prev.x - b.x || 1) * hx; state.vel.x = 0; }
      else { p.z = b.z + Math.sign(prev.z - b.z || 1) * hz; state.vel.z = 0; }
    }
    return floor;
  }
  const inSolid = (v) => solids().some(b => Math.abs(v.x - b.x) < b.w / 2 + 0.3 && Math.abs(v.z - b.z) < b.d / 2 + 0.3 && v.y < b.h + 0.3 && v.y > (b.base || -1));
  const camForward = () => new THREE.Vector3(-Math.sin(state.camYaw), 0, -Math.cos(state.camYaw));
  function faceCamera() { const f = camForward(); deku.rotation.y = Math.atan2(-f.x, -f.z); }
  const DUR = { smash: 0.5, delaware: 0.75, kick: 0.7, whip: 0.55, hero: 1e9, wave: 1e9, think: 1e9 };
  function doAct(type) {
    const pose = ['hero', 'wave', 'think'].includes(type);
    if (pose && state.act && state.act.type === type) { state.act = null; return; }
    state.act = { type, t: 0, pose, combo: state.combo };
  }
  function airJump() {
    if (state.floating || state.onGround || state.jumps >= 2) return;
    state.jumps = 2; state.vel.y = 17; state.flipT = 0; sfx.jump();
  }
  function damageEnemy(en, dmg, color) {
    en.hp -= dmg;
    spawnFloatingText(en.mesh.position.clone().add(new THREE.Vector3(0, 3, 0)), `-${dmg}`, color);
    const k = en.mesh.position.clone().sub(deku.position); k.y = 0;
    if (en.type !== 'boss') en.mesh.position.addScaledVector(k.normalize(), 1.6);
    if (en.hp <= 0) {
      en.alive = false; scene.remove(en.mesh);
      const reward = en.type === 'boss' ? 150 : 35;
      state.xp += reward; state.score += reward * 10;
      showToast(`+${reward} EXP — ¡VILLANO DERROTADO!`, '#facc15');
    }
  }
  function frontHit(range, arc, dmg) {
    const f = camForward(); faceCamera();
    for (const en of enemies) {
      if (!en.alive) continue;
      const d = en.mesh.position.clone().sub(deku.position);
      if (Math.abs(d.y) > 4) continue; d.y = 0;
      if (d.length() < range && d.angleTo(f) < arc) damageEnemy(en, dmg, '#f87171');
    }
  }
  function kick() {
    if (state.atkCd > 0) return; state.atkCd = 0.55; faceCamera(); doAct('kick'); sfx.smash();
    spawnShockwave(deku.position.clone().addScaledVector(camForward(), 1.6).add(new THREE.Vector3(0, 1, 0)), 0x38ef7d, 6);
    frontHit(4.2, 1.2, Math.round((14 + state.ofaLevels[state.ofaIndex] * 0.35) * state.strMult));
    showToast('SHOOT STYLE!');
  }
  function airShot() {
    if (state.atkCd > 0) return; state.atkCd = 0.8; faceCamera(); doAct('delaware'); sfx.smoke();
    for (let i = 1; i <= 5; i++) setTimeout(() => spawnShockwave(deku.position.clone().addScaledVector(camForward(), i * 4).add(new THREE.Vector3(0, 1.2, 0)), 0xd9fff0, 4), i * 55);
    frontHit(24, 0.2, Math.round((10 + state.ofaLevels[state.ofaIndex] * 0.25) * state.strMult));
    showToast('DELAWARE SMASH!');
  }

  // Rayos de Full Cowling
  const boltMat = new THREE.LineBasicMaterial({ color: 0x8dffc0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const bolts = [...Array(10)].map(() => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(6)].map(() => new THREE.Vector3())), boltMat);
    l.frustumCulled = false; l.visible = false; scene.add(l); return l;
  });
  const BOLT_J = ['chest', 'L_hand', 'R_hand', 'L_knee', 'R_knee', 'L_ankle', 'R_ankle', 'L_elbow', 'R_elbow'];
  let boltT = 0;
  const rnd = () => new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
  function updateBolts(dt, on) {
    boltT -= dt; if (on && boltT > 0) return; boltT = 0.06;
    for (const l of bolts) {
      l.visible = !!(on && Math.random() < 0.6); if (!l.visible) continue;
      const a = hero.joint(BOLT_J[Math.random() * BOLT_J.length | 0]), dir = rnd().normalize(), p = l.geometry.attributes.position;
      for (let k = 0; k < 6; k++) { p.setXYZ(k, a.x, a.y, a.z); a.addScaledVector(dir, 0.08).addScaledVector(rnd(), 0.18); }
      p.needsUpdate = true;
    }
  }

  // === INPUT ===""")

rep("    keys[e.code] = true;\n    if (!state.started) return;","""
    keys[e.code] = true;
    if (e.code === 'Space') e.preventDefault();
    if (!state.started) return;
    if (e.repeat) return;
    // Interacción directa por evento: no depende de que KeyE siga pulsada durante el frame.
    if (e.code === 'KeyE' && !state.paused) {
      const portalDistance = Math.hypot(deku.position.x + 90, deku.position.z + 63);
      if (!state.inUAInterior && portalDistance <= 8) {
        state.inUAInterior = true;
        window.uaInterior.visible = true;
        deku.position.set(0, 0, 119);
        state.vel.set(0, 0, 0);
        state.onGround = true;
        showToast('BIENVENIDO A LA U.A.', '#38ef7d');
        keys.KeyE = false;
        return;
      }
      if (state.inUAInterior) {
        state.inUAInterior = false;
        window.uaInterior.visible = false;
        deku.position.set(-90, 0, -68);
        state.vel.set(0, 0, 0);
        state.onGround = true;
        showToast('HAS SALIDO DE LA U.A.', '#facc15');
        keys.KeyE = false;
        return;
      }
    }
    if (!state.paused) {
      if (e.code === 'Space') airJump();
      if (e.code === 'KeyQ') kick();
      if (e.code === 'KeyR') airShot();
      if (e.code === 'KeyT') { state.walk = !state.walk; showToast(state.walk ? 'MODO CAMINATA' : 'MODO TROTE'); }
      if (e.code === 'KeyC' && !state.floating && state.onGround) state.crouch = !state.crouch;
      if (e.code === 'KeyH') doAct('hero');
      if (e.code === 'KeyJ') doAct('wave');
      if (e.code === 'KeyM') doAct('think');
    }""")    keys[e.code] = true;
    if (e.code === 'Space') e.preventDefault();
    if (!state.started) return;
    if (e.repeat) return;
    if (!state.paused) {
      if (e.code === 'Space') airJump();
      if (e.code === 'KeyQ') kick();
      if (e.code === 'KeyR') airShot();
      if (e.code === 'KeyT') { state.walk = !state.walk; showToast(state.walk ? 'MODO CAMINATA' : 'MODO TROTE'); }
      if (e.code === 'KeyC' && !state.floating && state.onGround) state.crouch = !state.crouch;
      if (e.code === 'KeyH') doAct('hero');
      if (e.code === 'KeyJ') doAct('wave');
      if (e.code === 'KeyM') doAct('think');
    }""")

# cámara con ratón, arrastre o dedo
block("  document.addEventListener('mousemove'","  // UI Helpers","""  const look = (dx, dy) => {
    state.camYaw -= dx * 0.0035;
    state.camPitch = Math.max(-0.2, Math.min(1.15, state.camPitch + dy * 0.003));
  };
  const lock = () => { if (!matchMedia('(pointer:coarse)').matches && canvas.requestPointerLock) { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } };
  document.addEventListener('mousemove', (e) => { if (document.pointerLockElement === canvas && !state.paused) look(e.movementX * 0.7, e.movementY * 0.7); });
  let drag = null;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.started || state.paused) return;
    if (document.pointerLockElement === canvas) { if (e.button === 2) kick(); else if (e.button === 0) performAttack(); return; }
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, mouse: e.pointerType === 'mouse', button: e.button };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    look(dx, dy);
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.mouse && drag.moved < 6) { if (drag.button === 2) kick(); else { performAttack(); lock(); } }
    drag = null;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { state.camDist = Math.max(2.5, Math.min(14, state.camDist * (1 + e.deltaY * 0.001))); }, { passive: true });

""")
rep("canvas.requestPointerLock();\n  };","lock();\n  };")

# Blackwhip: enemigo al frente o pared / techo
block("    let target = null;\n    let bestDist = 75;","    sfx.whip();","""    const f = camForward();
    let target = null, bestDist = 45;
    for (const en of enemies) {
      if (!en.alive) continue;
      const v = en.mesh.position.clone().sub(deku.position), d = v.length(); v.y = 0;
      if (d < bestDist && v.angleTo(f) < 0.6) { bestDist = d; target = en.mesh.position.clone().addScaledVector(v.normalize(), -2.2); target.y = 0; }
    }
    let anchor = target ? target.clone().add(new THREE.Vector3(0, 1.5, 0)) : null;
    if (!target) {
      for (let d = 3; d < 60 && !target; d += 0.5) {
        const p = deku.position.clone().addScaledVector(f, d);
        const b = solids().find(b => Math.abs(p.x - b.x) < b.w / 2 && Math.abs(p.z - b.z) < b.d / 2);
        if (b && b.h > deku.position.y + 0.5) { target = p.addScaledVector(f, 1.2); target.y = b.h + 0.6; anchor = target.clone(); }
      }
    }
    if (!target) { target = deku.position.clone().addScaledVector(f, 18); target.y = deku.position.y + 4; anchor = target.clone(); }
    faceCamera();
    state.whipTarget = anchor;
    const dist = target.distanceTo(deku.position);
    state.pull = { from: deku.position.clone(), to: target, t: 0, dur: Math.max(0.3, dist / 45) };
    state.whipVisualTimer = state.pull.dur;
    doAct('whip');
    state.onGround = false; state.crouch = false;
""")

# ataque principal
rep("    sfx.smash();\n    state.shake","    faceCamera(); state.combo++; doAct('smash');\n    sfx.smash();\n    state.shake")
block("    const hitPos = deku.position.clone()","    for (const c of crates) {","""    const hitPos = deku.position.clone().addScaledVector(camForward(), 2.2).add(new THREE.Vector3(0, 1.1, 0));
    spawnShockwave(hitPos, faBoost > 1 ? 0xf59e0b : 0x38ef7d, pct === 100 ? 14 : 7);

    for (const en of enemies) {
      if (!en.alive) continue;
      if (en.mesh.position.distanceTo(hitPos) < (pct === 100 ? 9 : 4.5)) damageEnemy(en, dmg, faBoost > 1 ? '#f59e0b' : '#f87171');
    }
""")
rep("c.mesh.position.distanceTo(hitPos) < 6","c.mesh.position.distanceTo(hitPos) < 4")

# bucle de movimiento
block("      // Movement\n","      // Blackwhip visual","""      // Movement
      let ix = 0, iz = 0;
      if (keys['KeyW']) iz += 1;
      if (keys['KeyS']) iz -= 1;
      if (keys['KeyA']) ix -= 1;
      if (keys['KeyD']) ix += 1;

      const sprinting = keys['ShiftLeft'] || keys['ShiftRight'];
      const ofaBoost = 1 + state.ofaIndex * 0.4;
      const gearBoost = state.gearshiftTimer > 0 ? 1.85 : 1.0;
      let moveSpeed = (sprinting ? 13 * ofaBoost : state.walk ? 1.6 : 5) * gearBoost * state.spdMult;
      if (state.crouch) moveSpeed *= 0.35;
      if (state.floating) moveSpeed = Math.max(moveSpeed, 8);

      const forward = camForward();
      const right = new THREE.Vector3(Math.cos(state.camYaw), 0, -Math.sin(state.camYaw));
      const moveDir = new THREE.Vector3().addScaledVector(forward, iz).addScaledVector(right, ix);
      const smooth = 1 - Math.exp(-dt * 10);
      if (moveDir.lengthSq() > 0.01) {
        moveDir.normalize();
        state.vel.x = THREE.MathUtils.lerp(state.vel.x, moveDir.x * moveSpeed, smooth);
        state.vel.z = THREE.MathUtils.lerp(state.vel.z, moveDir.z * moveSpeed, smooth);
        if (!state.act || state.act.pose) deku.rotation.y = Math.atan2(-moveDir.x, -moveDir.z);
        if (state.act && state.act.pose) state.act = null;
      } else {
        const k = Math.exp(-dt * 11); state.vel.x *= k; state.vel.z *= k;
      }

      const prev = deku.position.clone();
      const wasGround = state.onGround;
      if (state.pull) {
        const q = state.pull; q.t += dt;
        const u = Math.min(1, q.t / q.dur), e = u * u * (3 - 2 * u);
        deku.position.lerpVectors(q.from, q.to, e);
        deku.position.y += Math.sin(u * Math.PI) * 2;
        state.vel.set(0, 0, 0); state.onGround = false;
        if (u >= 1) state.pull = null;
      } else {
        if (state.floating) {
          state.vel.y = 0;
          if (keys['Space']) state.vel.y = 10;
          if (keys['KeyC'] || keys['ControlLeft']) state.vel.y = -10;
          state.jumps = 0; state.onGround = false; state.crouch = false;
        } else {
          if (keys['Space'] && state.onGround) {
            state.vel.y = (13 + state.ofaIndex * 4) * (state.faJin >= 50 ? 1.35 : 1);
            state.onGround = false; state.jumps = 1; state.crouch = false;
            sfx.jump();
          }
          state.vel.y -= 36 * dt;
        }
        deku.position.addScaledVector(state.vel, dt);
        const floor = collide(prev);
        if (deku.position.y <= floor && state.vel.y <= 0) {
          if (!wasGround && state.vel.y < -12) { state.land = Math.min(1, -state.vel.y / 30); spawnShockwave(deku.position.clone().setY(floor + 0.1), 0xe2e8f0, 4); }
          deku.position.y = floor; state.vel.y = 0; state.onGround = true; state.jumps = 0;
        } else state.onGround = false;
      }
      deku.position.x = Math.max(-130, Math.min(130, deku.position.x));
      deku.position.z = Math.max(-130, Math.min(130, deku.position.z));

      // Animación
      state.land = Math.max(0, state.land - dt * 3);
      state.flipT = Math.min(1, state.flipT + dt * 2.2);
      if (state.act) { state.act.t += dt; if (state.act.t > DUR[state.act.type]) state.act = null; }
      const speed = Math.hypot(state.vel.x, state.vel.z);
      const fighting = state.act && ['smash', 'kick', 'delaware'].includes(state.act.type);
      const power = sprinting && speed > 6 || state.gearshiftTimer > 0 || fighting || state.ofaIndex > 0;
      if (hero) {
        hero.update(dt, { speed, air: !state.onGround, vy: state.vel.y, float: state.floating, crouch: state.crouch,
          cowl: state.ofaIndex > 0, land: state.land, flipT: state.flipT, act: state.act });
        deku.updateMatrixWorld(true);
        updateBolts(dt, power);
      }
      auraRing.visible = !!(power && state.onGround);

""")
rep("deku.position.clone().add(new THREE.Vector3(0, 2, 0)),\n","hero ? hero.hand() : deku.position,\n")

# cámara más cercana y que no atraviese edificios
block("      const dist = 12;","      // Update HUD","""      const target = new THREE.Vector3(deku.position.x, deku.position.y + 1.3, deku.position.z);
      const off = new THREE.Vector3(Math.sin(state.camYaw) * Math.cos(state.camPitch), Math.sin(state.camPitch) + 0.08, Math.cos(state.camYaw) * Math.cos(state.camPitch));
      let dist = 0.6;
      while (dist < state.camDist && !inSolid(target.clone().addScaledVector(off, dist + 0.3))) dist += 0.3;
      const camPos = target.clone().addScaledVector(off, Math.min(dist, state.camDist));
      camPos.y = Math.max(0.4, camPos.y);
      camera.position.lerp(camPos, 1 - Math.exp(-dt * 14));
      camera.position.x += (Math.random() - 0.5) * state.shake * 0.5;
      camera.position.y += (Math.random() - 0.5) * state.shake * 0.5;
      camera.lookAt(target);

""")

# textos, móvil
rep("<div><b>Click Izq</b> — Combo / Detroit Smash</div>","<div><b>Click Izq</b> — Combo / Detroit Smash</div>\n    <div><b>Click Der / Q</b> — Shoot Style</div>\n    <div><b>R</b> — Delaware Smash</div>\n    <div><b>T</b> — Caminar / Trotar</div>\n    <div><b>H / J / M</b> — Pose / Saludo / Murmurar</div>\n    <div><b>Rueda</b> — Zoom</div>")
rep("</style>","""  #touch { display: none; }
  #credit { margin-top: 14px; font-size: 11px; color: #94a3b8; }
  #credit a { color: #38ef7d; }
  #start-screen { overflow: auto; justify-content: safe center; }
  @media (max-width: 700px) {
    #start-screen h1 { font-size: 30px; }
    .controls-grid { grid-template-columns: 1fr; }
    #status-panel { width: 190px; }
    #mission-panel, #hotbar, #crosshair { display: none; }
    #minimap { width: 100px; height: 100px; }
  }
  @media (pointer: coarse) {
    #hotbar { display: none; }
    #touch { display: block; }
    #stick { position: absolute; left: 20px; bottom: 30px; width: 112px; height: 112px; border-radius: 50%; border: 2px solid rgba(56,239,125,.5); background: rgba(10,16,30,.4); pointer-events: auto; touch-action: none; }
    #knob { position: absolute; left: 34px; top: 34px; width: 44px; height: 44px; border-radius: 50%; background: #38ef7d; opacity: .85; }
    #tbtns { position: absolute; right: 12px; bottom: 22px; width: 206px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    #tbtns button { pointer-events: auto; touch-action: none; padding: 12px 2px; font-size: 11px; }
  }
</style>""")
rep('<button id="play-btn" disabled>Cargando a Deku…</button>','''<button id="play-btn" disabled>Cargando a Deku…</button>
  <div id="credit">Modelo: <a href="https://sketchfab.com/3d-models/izuku-midoriya-ofa-mhur-8083e694950240deaf03779cd46d7c65" target="_blank" rel="noopener">"Izuku Midoriya OFA - MHUR"</a> de Ye ye 2, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></div>''')
btn=lambda c,t:f'<button class="icon-btn" data-c="{c}">{t}</button>'
rep('  <div id="hotbar">','  <div id="touch"><div id="stick"><div id="knob"></div></div><div id="tbtns">'+''.join(btn(c,t) for c,t in [('KeyG','Gear'),('KeyV','Humo'),('KeyF','Fa Jin'),('Digit3','Float'),('KeyC','Bajar'),('Digit1','OFA %'),('Digit2','Whip'),('KeyR','Delaware'),('KeyE','Rescatar'),('ShiftLeft','Sprint'),('KeyQ','Patada'),('atk','Smash'),('KeyH','Pose'),('KeyT','Caminar'),('Space','Saltar')])+'</div></div>\n  <div id="hotbar">')
rep("  // === MINIMAP ===","""  // === TÁCTIL ===
  const press = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  for (const b of document.querySelectorAll('[data-c]')) {
    const c = b.dataset.c;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (c === 'atk') performAttack(); else press(c, true); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { if (c !== 'atk' && keys[c]) press(c, false); });
  }
  const stick = document.getElementById('stick'), knob = document.getElementById('knob');
  let sid = null;
  const setStick = (x, y) => { keys.KeyW = y < -0.35; keys.KeyS = y > 0.35; keys.KeyA = x < -0.35; keys.KeyD = x > 0.35; knob.style.transform = `translate(${x * 36}px, ${y * 36}px)`; };
  const moveStick = (e) => { const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } setStick(x, y); };
  stick.addEventListener('pointerdown', (e) => { sid = e.pointerId; stick.setPointerCapture(sid); moveStick(e); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === sid) moveStick(e); });
  for (const ev of ['pointerup', 'pointercancel']) stick.addEventListener(ev, () => { sid = null; setStick(0, 0); });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  window.__t = { state, deku, enemies, buildings, performAttack };

  // === MINIMAP ===""")
open('patched.html','w',encoding='utf-8').write(s)
