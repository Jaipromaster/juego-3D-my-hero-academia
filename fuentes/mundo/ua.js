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
  }

