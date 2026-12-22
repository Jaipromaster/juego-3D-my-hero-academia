  // === ACADEMIA U.A. (campus en la esquina noroeste) ===
  {
    const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
    const box = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = h > 0.5; m.receiveShadow = true; scene.add(m); return m;
    };
    // bloque sólido apoyado en el suelo (choca y sale en el minimapa)
    const block = (w, h, d, mat, x, z) => { box(w, h, d, mat, x, h / 2, z); buildings.push({ x, z, w, d, h }); };
    const flat = (w, d, color, x, y, z) => box(w, 0.02, d, std(color), x, y, z);
    const sign = (text, w, h, x, y, z, bg = '#0b2a5b') => {
      const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
      const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#fde68a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `900 ${Math.min(c.height * 0.7, 500 / text.length * 1.5)}px sans-serif`;
      g.fillText(text, c.width / 2, c.height / 2);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
      m.position.set(x, y, z); scene.add(m);
    };
    // fachada de cristal
    const glass = (cols, rows) => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'); g.fillStyle = '#dbe7f3'; g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#3b82c4'; g.fillRect(4, 8, 56, 48); g.fillStyle = '#7cc0ee'; g.fillRect(4, 8, 56, 16);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(cols, rows);
      return std(0xffffff, { map: t, roughness: 0.25, metalness: 0.3 });
    };
    const stone = std(0xd6d3c9), white = std(0xf1f5f9), roof = std(0x1e3a5f);

    // suelo del campus
    flat(76, 76, 0x3f8f52, -94, 0.06, -94);
    flat(12, 46, 0xcbc5b4, -90, 0.08, -79);
    flat(44, 12, 0xcbc5b4, -94, 0.09, -97);

    // muralla (sur y este) y portón
    block(32, 4, 3, stone, -115, -57.5);
    block(24, 4, 3, stone, -69, -57.5);
    block(3, 4, 73, stone, -57.5, -95.5);
    block(3, 9, 3.4, white, -98, -57.5);
    block(3, 9, 3.4, white, -82, -57.5);
    box(19, 3, 3.4, roof, -90, 10.5, -57.5); buildings.push({ x: -90, z: -57.5, w: 19, d: 3.4, h: 12, base: 9 });
    sign('U.A.', 10, 2.6, -90, 10.5, -55.75);

    // edificio principal: cuerpo central y dos torres
    block(24, 32, 12, glass(8, 10), -94, -112);
    for (const x of [-112, -76]) {
      block(12, 48, 14, glass(4, 15), x, -112);
      box(12.6, 1.2, 14.6, roof, x, 48.3, -112);
    }
    for (const y of [20, 40]) for (const x of [-106, -82]) box(1, 1.2, 12.4, white, x, y, -111);
    box(24.6, 1.2, 12.6, roof, -94, 32.3, -112);
    sign('U.A. HIGH SCHOOL', 22, 4.6, -94, 25, -105.9);
    box(12, 0.8, 4, white, -94, 5, -104);
    box(8, 3.9, 0.3, std(0x0f172a), -94, 2.85, -105.9);
    // escalinata (se puede subir caminando)
    [[13, 0.9, -105.4], [14.3, 0.6, -104.2], [15.6, 0.3, -103]].forEach(([w, h, z]) => block(w, h, 1.2, std(0x94a3b8), -94, z));

    // dormitorios y gimnasio
    block(14, 10, 22, std(0xc2745a), -123, -80);
    box(14.6, 0.8, 22.6, roof, -123, 10.3, -80);
    sign('DORMITORIOS', 13, 2, -123, 7.5, -68.8);
    block(18, 9, 16, std(0x94a3b8), -69, -78);
    box(18.6, 0.8, 16.6, roof, -69, 9.3, -78);
    sign('GIMNASIO GAMMA', 15, 2.2, -69, 6, -69.8);

    // árboles del camino
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.4, 2.4, 6), leafGeo = new THREE.DodecahedronGeometry(1.7);
    for (let z = -64; z >= -88; z -= 8) for (const x of [-99, -81]) {
      const t = new THREE.Mesh(trunkGeo, std(0x78350f)); t.position.set(x, 1.2, z); scene.add(t);
      const l = new THREE.Mesh(leafGeo, std(0x22a355)); l.position.set(x, 3.4, z); l.castShadow = true; scene.add(l);
      buildings.push({ x, z, w: 0.8, d: 0.8, h: 2.4 });
    }

    // campo de práctica: cajas que se pueden romper
    flat(20, 14, 0xb98b5e, -111, 0.1, -66);
    for (let i = 0; i < 6; i++) {
      const c = box(2, 2, 2, std(0xb45309), -117 + (i % 3) * 6, 1.1, -70 + Math.floor(i / 3) * 7);
      crates.push({ mesh: c, hp: 20, alive: true });
    }
    // === PORTAL DE ENTRADA E INTERIOR JUGABLE DE LA U.A. ===
    const portal = new THREE.Group();
    window.uaPortal = portal;
    const portalRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.0, 0.16, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x38ef7d, transparent: true, opacity: 0.95 })
    );
    portalRing.position.y = 0.18;
    portalRing.rotation.x = Math.PI / 2;
    portal.add(portalRing);
    const portalBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 5.5, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38ef7d, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    );
    portalBeam.position.y = 2.75;
    portal.add(portalBeam);
    const portalLight = new THREE.PointLight(0x38ef7d, 2.2, 13);
    portalLight.position.y = 2.5;
    portal.add(portalLight);
    portal.position.set(-90, 0.12, -63);
    scene.add(portal);

    const uaInterior = new THREE.Group();
    window.uaInterior = uaInterior;
    const interiorMat = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
    const roomBox = (w, h, d, color, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), interiorMat(color));
      mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; uaInterior.add(mesh);
      return mesh;
    };
    // Vestíbulo amplio, con ventanales, recepción y pasillos.
    roomBox(34, 0.5, 28, 0x9ca3af, 300, -0.25, 300);
    roomBox(34, 8, 0.6, 0xe2e8f0, 300, 4, 286);
    roomBox(0.6, 8, 28, 0xe2e8f0, 283, 4, 300);
    roomBox(0.6, 8, 28, 0xe2e8f0, 317, 4, 300);
    roomBox(34, 8, 0.6, 0xe2e8f0, 300, 4, 314);
    roomBox(34, 0.5, 28, 0x334155, 300, 8, 300);
    // Puerta de salida: hueco central en el muro sur.
    roomBox(10, 8, 0.6, 0xe2e8f0, 288, 4, 314);
    roomBox(10, 8, 0.6, 0xe2e8f0, 312, 4, 314);
    // Mostrador de recepción y señalización.
    roomBox(9, 1.3, 2, 0x1e3a8a, 300, 0.65, 293);
    roomBox(12, 0.18, 0.3, 0xfacc15, 300, 1.35, 291.9);
    const uaSignCanvas = document.createElement('canvas');
    uaSignCanvas.width = 512; uaSignCanvas.height = 128;
    const uaSignCtx = uaSignCanvas.getContext('2d');
    uaSignCtx.fillStyle = '#0b2a5b'; uaSignCtx.fillRect(0, 0, 512, 128);
    uaSignCtx.fillStyle = '#facc15'; uaSignCtx.font = 'bold 58px sans-serif'; uaSignCtx.textAlign = 'center';
    uaSignCtx.fillText('U.A. ACADEMY', 256, 82);
    const uaSign = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(uaSignCanvas) }));
    uaSign.position.set(300, 5.2, 285.65); uaInterior.add(uaSign);
    // Columnas, luces de techo y bancos.
    for (const x of [288, 312]) {
      roomBox(0.8, 7, 0.8, 0x1e40af, x, 3.5, 300);
      const lamp = new THREE.PointLight(0xe0f2fe, 1.25, 16);
      lamp.position.set(x, 7.2, 300); uaInterior.add(lamp);
    }
    for (const z of [298, 304]) {
      roomBox(5, 0.55, 1.5, 0x475569, 292, 0.28, z);
      roomBox(5, 0.55, 1.5, 0x475569, 308, 0.28, z);
    }
    uaInterior.visible = false;
    scene.add(uaInterior);
    // Colisiones interiores para no atravesar paredes.
    buildings.push(
      { x: 300, z: 286, w: 34, d: 0.6, h: 8 },
      { x: 283, z: 300, w: 0.6, d: 28, h: 8 },
      { x: 317, z: 300, w: 0.6, d: 28, h: 8 },
      { x: 288, z: 314, w: 10, d: 0.6, h: 8 },
      { x: 312, z: 314, w: 10, d: 0.6, h: 8 }
    );

  }

