import * as THREE from 'three';

// Procedural handcrafted textures (wool felt, walnut wood, bark, brass plaque, sprites, warm studio env)

export function createFeltTexture(baseHex = '#fff8f0', speckHex = '#ecd9c6', size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = baseHex;
  g.fillRect(0, 0, size, size);

  // Soft plush wool-felt grain fibers
  g.strokeStyle = speckHex;
  g.globalAlpha = 0.22;
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 3 + Math.random() * 8;
    const ang = Math.random() * Math.PI * 2;
    g.lineWidth = 0.8 + Math.random() * 1.1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }
  g.globalAlpha = 0.15;
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 320; i++) {
    g.beginPath();
    g.arc(Math.random() * size, Math.random() * size, 0.8 + Math.random() * 1.6, 0, Math.PI * 2);
    g.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWalnutTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#5a3420');
  grad.addColorStop(0.5, '#472717');
  grad.addColorStop(1, '#58331f');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);

  // Organic wood grain lines
  for (let i = 0; i < 120; i++) {
    const y0 = (i / 120) * size;
    g.strokeStyle = i % 3 === 0 ? 'rgba(28, 13, 6, 0.34)' : 'rgba(135, 82, 46, 0.22)';
    g.lineWidth = 1 + Math.random() * 2.4;
    g.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const wave = Math.sin((x / size) * Math.PI * 4 + i * 0.42) * 5 + Math.sin(x * 0.04 + i) * 2;
      if (x === 0) g.moveTo(x, y0 + wave);
      else g.lineTo(x, y0 + wave);
    }
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBarkTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#73442a';
  g.fillRect(0, 0, size, size);

  for (let i = 0; i < 85; i++) {
    const x = Math.random() * size;
    g.strokeStyle = i % 2 === 0 ? 'rgba(54, 28, 15, 0.45)' : 'rgba(155, 102, 62, 0.28)';
    g.lineWidth = 1.5 + Math.random() * 3.5;
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(
      x + (Math.random() - 0.5) * 14, size * 0.33,
      x + (Math.random() - 0.5) * 14, size * 0.66,
      x + (Math.random() - 0.5) * 10, size
    );
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNameplateTexture(text = 'Merry Christmas') {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const g = c.getContext('2d');

  // Brushed antique brass plate gradient
  const bg = g.createLinearGradient(0, 0, c.width, c.height);
  bg.addColorStop(0, '#e3b868');
  bg.addColorStop(0.32, '#f7d996');
  bg.addColorStop(0.68, '#d49d47');
  bg.addColorStop(1, '#b57d30');
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);

  // Subtle horizontal brushed sheen
  g.strokeStyle = 'rgba(255, 245, 215, 0.16)';
  for (let y = 0; y < c.height; y += 3) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(c.width, y);
    g.stroke();
  }

  // Inner embossed frame
  g.strokeStyle = 'rgba(92, 52, 18, 0.55)';
  g.lineWidth = 4;
  g.strokeRect(16, 16, c.width - 32, c.height - 32);

  // Corner brass rivets
  const rivets = [[34, 34], [c.width - 34, 34], [34, c.height - 34], [c.width - 34, c.height - 34]];
  rivets.forEach(([rx, ry]) => {
    g.fillStyle = '#8b5620';
    g.beginPath();
    g.arc(rx, ry, 7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffebb6';
    g.beginPath();
    g.arc(rx - 2, ry - 2, 2.6, 0, Math.PI * 2);
    g.fill();
  });

  // Engraved lettering
  const label = text.length > 22 ? text.slice(0, 22) : text;
  const fontSize = label.length > 14 ? 42 : 52;
  g.font = `600 ${fontSize}px Georgia, "Songti SC", "PingFang SC", serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  // Light bevel shadow then deep engraved ink
  g.fillStyle = 'rgba(255, 244, 210, 0.6)';
  g.fillText(label, c.width / 2, c.height / 2 + 2);
  g.fillStyle = '#4e290e';
  g.fillText(label, c.width / 2, c.height / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createSnowflakeSprite() {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const h = S / 2;

  const grd = g.createRadialGradient(h, h, 0, h, h, h);
  grd.addColorStop(0, 'rgba(255, 253, 248, 1)');
  grd.addColorStop(0.35, 'rgba(255, 250, 242, 0.85)');
  grd.addColorStop(0.7, 'rgba(255, 245, 232, 0.25)');
  grd.addColorStop(1, 'rgba(255, 245, 232, 0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowSprite(hex = '#ffd88a') {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const h = S / 2;

  const col = new THREE.Color(hex);
  const r = Math.round(col.r * 255);
  const gr = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  const grd = g.createRadialGradient(h, h, 0, h, h, h);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.22, `rgba(${r},${gr},${b},0.85)`);
  grd.addColorStop(0.55, `rgba(${r},${gr},${b},0.22)`);
  grd.addColorStop(1, `rgba(${r},${gr},${b},0)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHeartSprite(color = '#ff98a4') {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.translate(S / 2, S / 2 + 6);

  // Warm soft glow behind heart
  const grd = g.createRadialGradient(0, -6, 4, 0, -6, 54);
  grd.addColorStop(0, 'rgba(255, 235, 235, 0.7)');
  grd.addColorStop(1, 'rgba(255, 180, 190, 0)');
  g.fillStyle = grd;
  g.beginPath();
  g.arc(0, -6, 54, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = color;
  const s = 34;
  g.beginPath();
  g.moveTo(0, s * 0.55);
  g.bezierCurveTo(-s * 1.2, -s * 0.25, -s * 0.55, -s * 1.15, 0, -s * 0.4);
  g.bezierCurveTo(s * 0.55, -s * 1.15, s * 1.2, -s * 0.25, 0, s * 0.55);
  g.closePath();
  g.fill();

  // Cute glossy highlight on heart
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath();
  g.ellipse(-12, -16, 7, 4, -0.5, 0, Math.PI * 2);
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Cozy warm room environment map (gives glass dome & brass authentic specular reflections offline!)
export function createWarmRoomEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#211512');

  // Soft warm fireplace light card (front-left)
  const makeLightCard = (color, intensity, w, h, pos, lookAt = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(...lookAt);
    envScene.add(m);
  };

  // Arched cozy window light reflection (creates the iconic snow globe curve gleam!)
  makeLightCard('#fff3d9', 3.4, 4.2, 6.2, [-6, 5.5, 5.5]);
  // Warm amber candle fill (right)
  makeLightCard('#ffba6b', 2.4, 5.5, 4.5, [7, 2.0, 4.0]);
  // Soft snowy winter skylight (top)
  makeLightCard('#dcebff', 1.4, 8, 8, [0, 9, -2]);
  // Warm rose-amber bounce (bottom-front)
  makeLightCard('#c97748', 1.1, 8, 5, [0, -5, 5]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}
