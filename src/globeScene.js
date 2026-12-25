import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createBarkTexture,
  createFeltTexture,
  createGlowSprite,
  createHeartSprite,
  createNameplateTexture,
  createSnowflakeSprite,
  createWalnutTexture,
  createWarmRoomEnv
} from './textures.js';
import { createBrownBunny, createTeddyBear, createWhiteBunny } from './characters.js';

const GLOBE_CENTER_Y = 1.15;
const GLOBE_R = 2.55;
const TRACK_R = 1.72;
const TAU = Math.PI * 2;

export function groundY(x, z) {
  const r2 = x * x + z * z;
  const r = Math.sqrt(r2);
  const mound = 0.17 * Math.exp(-r2 * 0.44);
  const rimDrop = -0.045 * Math.pow(Math.min(1, r / 2.24), 2.2);
  return mound + rimDrop;
}

function tagMeshInteractive(root, id) {
  root.traverse((o) => {
    if (o.isMesh) {
      o.userData.interactive = id;
    }
  });
}

// Sculpted fluted storybook pine bough tier (organic wavy skirt instead of plain cone)
function createScallopedPineTier(radius, height, lobes = 11, snowCap = false) {
  const radialSegs = lobes * 6;
  const heightSegs = 10;
  const geom = new THREE.ConeGeometry(radius, height, radialSegs, heightSegs, false);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const hNorm = (y + height / 2) / height; // 0 at bottom, 1 at top
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const ang = Math.atan2(z, x);
      const wave = 1 + (snowCap ? 0.11 : 0.13) * Math.sin(ang * lobes) * (1 - hNorm * 0.72);
      // Slight gentle bell-curve flare near the bough skirt
      const bell = 1 + 0.12 * Math.sin((1 - hNorm) * Math.PI);
      const droop = -0.075 * Math.pow(1 - hNorm, 2.2) * (0.5 + 0.5 * Math.sin(ang * lobes));
      pos.setXYZ(i, x * wave * bell, y + droop, z * wave * bell);
    }
  }
  geom.computeVertexNormals();
  return geom;
}

function createStarGeometry(outerR = 0.22, innerR = 0.095, depth = 0.065) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3
  });
  geom.center();
  return geom;
}

function createWrappedGift(w, h, d, boxColor, ribbonColor) {
  const g = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.65, metalness: 0.06 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.35, metalness: 0.32 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
  box.position.y = h / 2;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  // Lid slightly wider
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.07, h * 0.24, d * 1.07), boxMat);
  lid.position.y = h * 0.92;
  lid.castShadow = true;
  g.add(lid);

  // Crossed ribbons
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.09, h * 1.06, d * 0.22), ribMat);
  rib1.position.y = h * 0.53;
  g.add(rib1);

  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h * 1.06, d * 1.09), ribMat);
  rib2.position.y = h * 0.53;
  g.add(rib2);

  // Cute bow loops on top
  [-1, 1].forEach((side) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(w * 0.16, w * 0.045, 8, 14), ribMat);
    loop.position.set(side * w * 0.16, h * 1.08, 0);
    loop.rotation.set(0.3, 0, -side * 0.45);
    g.add(loop);
  });

  return g;
}

function createMiniPine(scale = 1) {
  const g = new THREE.Group();
  const pineMat = new THREE.MeshStandardMaterial({ color: '#2d684b', roughness: 0.85 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#fff9f2', roughness: 0.92 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6b3f26', roughness: 0.9 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.18, 10), trunkMat);
  trunk.position.y = 0.09;
  trunk.castShadow = true;
  g.add(trunk);

  [
    { y: 0.24, r: 0.22, h: 0.28 },
    { y: 0.42, r: 0.17, h: 0.24 },
    { y: 0.58, r: 0.11, h: 0.20 }
  ].forEach((tier) => {
    const m = new THREE.Mesh(createScallopedPineTier(tier.r, tier.h, 8, false), pineMat);
    m.position.y = tier.y;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);

    const cap = new THREE.Mesh(createScallopedPineTier(tier.r * 0.86, tier.h * 0.62, 8, true), snowMat);
    cap.position.y = tier.y + tier.h * 0.2;
    g.add(cap);
  });

  g.scale.setScalar(scale);
  return g;
}

function createMiniSnowman() {
  const g = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({ map: createFeltTexture('#fffbf5', '#e4ecf5', 128), roughness: 0.9 });
  const coalMat = new THREE.MeshStandardMaterial({ color: '#241815', roughness: 0.4 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: '#ef7b38', roughness: 0.6 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#cf3f46', roughness: 0.85 });

  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 16), snowMat);
  b1.position.y = 0.14;
  b1.scale.set(1.05, 0.92, 1.05);
  b1.castShadow = true;
  g.add(b1);

  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 16), snowMat);
  b2.position.y = 0.34;
  b2.castShadow = true;
  g.add(b2);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.028, 10, 20), redMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.255;
  g.add(scarf);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.085, 10), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.34, 0.135);
  g.add(nose);

  [-0.042, 0.042].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), coalMat);
    eye.position.set(ex, 0.37, 0.105);
    g.add(eye);
  });

  // Mini bucket hat
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 16), coalMat);
  hatBrim.position.set(0.01, 0.435, 0);
  hatBrim.rotation.z = -0.14;
  g.add(hatBrim);
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.11, 16), coalMat);
  hatTop.position.set(0.018, 0.49, 0);
  hatTop.rotation.z = -0.14;
  g.add(hatTop);

  return g;
}

export class FairytaleSnowGlobe {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.theme = 'night';
    this.themeBlend = 0; // 0 = night, 1 = dusk

    this.time = 0;
    this.windEnergy = 0.65; // Starts gently alive
    this.musicPulse = 0;
    this.trainAngle = 0.35;
    this.trainBoost = 0;
    this.doorOpenTarget = 0;
    this.doorOpenAmount = 0;
    this.starPulse = 0;

    // Globe spring shake state
    this.shakeRotZ = 0;
    this.shakeVelZ = 0;
    this.shakeRotX = 0;
    this.shakeVelX = 0;

    // Key winding spring spin
    this.keySpinQueue = 0;

    this.floatingEffects = [];
    this.chimneySmoke = [];
    this.trainSmoke = [];
    this.fairyLights = [];
    this.trainWheels = [];

    this._initRenderer();
    this._initScene();
    this._initLights();
    this._buildBaseAndKey();
    this._buildSnowGround();
    this._buildTreehouseAndTree();
    this._buildTrainAndTrack();
    this._buildCharactersAndProps();
    this._buildGlassDome();
    this._buildSnowSystem();
    this._buildAmbientBokeh();
    this._initInteraction();

    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.lastFrame = performance.now();
    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.environment = createWarmRoomEnv(this.renderer);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    this.camera.position.set(0.45, 2.75, 12.1);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.set(0.14, 1.08, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 6.2;
    this.controls.maxDistance = 16.5;
    this.controls.minPolarAngle = 0.32;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.36;

    // Root container for the entire snow globe (so shaking rocks the globe naturally)
    this.globeRoot = new THREE.Group();
    this.scene.add(this.globeRoot);
  }

  _initLights() {
    // Warm hearth hemisphere fill
    this.hemiLight = new THREE.HemisphereLight('#fff2dc', '#4b2a20', 0.95);
    this.scene.add(this.hemiLight);

    // Primary warm honey key light casting velvety soft shadows onto snow
    this.keyLight = new THREE.DirectionalLight('#ffdfad', 1.85);
    this.keyLight.position.set(4.8, 7.6, 5.4);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 20;
    this.keyLight.shadow.camera.left = -3.4;
    this.keyLight.shadow.camera.right = 3.4;
    this.keyLight.shadow.camera.top = 4.2;
    this.keyLight.shadow.camera.bottom = -2.2;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.radius = 3;
    this.scene.add(this.keyLight);

    // Soft cool-blue / dusk-rose rim light for rich Pixar-style snow contrast
    this.rimLight = new THREE.DirectionalLight('#9ec2f5', 0.85);
    this.rimLight.position.set(-5.2, 4.2, -4.5);
    this.scene.add(this.rimLight);

    // Gentle warm front bounce so bunny & bear faces are always invitingly lit
    this.frontFill = new THREE.PointLight('#ffca88', 0.95, 9, 1.4);
    this.frontFill.position.set(-1.6, 1.8, 4.2);
    this.scene.add(this.frontFill);
  }

  _buildBaseAndKey() {
    const baseGroup = new THREE.Group();
    this.globeRoot.add(baseGroup);

    const walnutTex = createWalnutTexture(512);
    const walnutMat = new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.42,
      metalness: 0.08
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: '#e2b25a',
      roughness: 0.24,
      metalness: 0.86
    });

    // Turned classical wooden music-box pedestal via LatheGeometry
    const profile = [
      new THREE.Vector2(0.0, -1.20),
      new THREE.Vector2(2.58, -1.20),
      new THREE.Vector2(2.64, -1.12),
      new THREE.Vector2(2.60, -0.96),
      new THREE.Vector2(2.46, -0.84),
      new THREE.Vector2(2.38, -0.40),
      new THREE.Vector2(2.44, -0.22),
      new THREE.Vector2(2.32, -0.08),
      new THREE.Vector2(2.26, 0.06),
      new THREE.Vector2(2.12, 0.06),
      new THREE.Vector2(2.12, -0.08),
      new THREE.Vector2(0.0, -0.08)
    ];
    const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), walnutMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    baseGroup.add(baseMesh);

    // Ornate brushed-brass decorative rings
    const topRing = new THREE.Mesh(new THREE.TorusGeometry(2.31, 0.052, 16, 72), brassMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = -0.02;
    baseGroup.add(topRing);

    const midRing = new THREE.Mesh(new THREE.TorusGeometry(2.43, 0.032, 14, 72), brassMat);
    midRing.rotation.x = Math.PI / 2;
    midRing.position.y = -0.24;
    baseGroup.add(midRing);

    const botRing = new THREE.Mesh(new THREE.TorusGeometry(2.61, 0.042, 14, 72), brassMat);
    botRing.rotation.x = Math.PI / 2;
    botRing.position.y = -1.04;
    baseGroup.add(botRing);

    // 4 cute turned brass feet under pedestal
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), brassMat);
      foot.scale.set(1.15, 0.65, 1.15);
      foot.position.set(Math.cos(a) * 2.25, -1.24, Math.sin(a) * 2.25);
      baseGroup.add(foot);
    }

    // Curved engraved front brass nameplate
    this.nameplateMat = new THREE.MeshStandardMaterial({
      map: createNameplateTexture('Merry Christmas'),
      roughness: 0.3,
      metalness: 0.72
    });
    const plaqueGeom = new THREE.CylinderGeometry(2.425, 2.455, 0.42, 32, 1, true, -0.44, 0.88);
    this.nameplateMesh = new THREE.Mesh(plaqueGeom, this.nameplateMat);
    this.nameplateMesh.position.y = -0.58;
    baseGroup.add(this.nameplateMesh);

    // Subtle warm tabletop shadow/reflection disc beneath the snow globe
    const tableDisc = new THREE.Mesh(
      new THREE.CircleGeometry(3.8, 48),
      new THREE.MeshBasicMaterial({
        map: createGlowSprite('#4e2a16'),
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      })
    );
    tableDisc.rotation.x = -Math.PI / 2;
    tableDisc.position.y = -1.32;
    this.scene.add(tableDisc);

    // Interactive 3D Brass Wind-Up Key on the right side of the walnut base!
    this.windKeyPivot = new THREE.Group();
    this.windKeyPivot.position.set(2.42, -0.60, 0.18);
    this.windKeyPivot.rotation.y = -0.07;

    const keyhole = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 12, 24), brassMat);
    keyhole.rotation.y = Math.PI / 2;
    keyhole.position.x = -0.02;
    this.windKeyPivot.add(keyhole);

    // Rotating handle part
    this.windKeySpinner = new THREE.Group();
    this.windKeyPivot.add(this.windKeySpinner);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.46, 16), brassMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.22;
    this.windKeySpinner.add(shaft);

    // Butterfly bow ears of antique clockwork key
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.044, 14, 24), brassMat);
      ear.position.set(0.49, side * 0.16, 0);
      ear.scale.set(1.08, 0.92, 0.72);
      this.windKeySpinner.add(ear);
    });
    const centerPin = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), brassMat);
    centerPin.position.set(0.45, 0, 0);
    this.windKeySpinner.add(centerPin);

    tagMeshInteractive(this.windKeyPivot, 'wind-key');
    baseGroup.add(this.windKeyPivot);
  }

  _buildSnowGround() {
    const snowTex = createFeltTexture('#fffaf2', '#e8dfd4', 256);
    const snowMat = new THREE.MeshStandardMaterial({
      map: snowTex,
      roughness: 0.88,
      metalness: 0.02
    });

    // Sculpted snowy terrain fitting neatly inside the base rim
    const geom = new THREE.CylinderGeometry(2.24, 2.20, 0.26, 64, 10, false);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (y > 0) {
        pos.setY(i, groundY(x, z));
      } else {
        pos.setY(i, -0.14);
      }
    }
    geom.computeVertexNormals();

    const snowMesh = new THREE.Mesh(geom, snowMat);
    snowMesh.receiveShadow = true;
    this.globeRoot.add(snowMesh);

    // Tiny cozy warm cobblestone stepping stones from the fairy treehouse door to the front clearing
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#c4ab93', roughness: 0.86 });
    [
      [0.0, 0.42, 0.13, 0.09],
      [-0.06, 0.62, 0.11, 0.08],
      [0.05, 0.80, 0.12, 0.085],
      [0.02, 0.99, 0.10, 0.075]
    ].forEach(([sx, sz, rx, rz], idx) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(rx, rx * 1.08, 0.03, 12), stoneMat);
      st.scale.set(1, 1, rz / rx);
      st.rotation.y = idx * 0.5;
      st.position.set(sx, groundY(sx, sz) + 0.008, sz);
      st.receiveShadow = true;
      this.globeRoot.add(st);
    });

    // Subtle glittering snow-sparkle points nestled across the snow surface
    const sparkleCount = 130;
    const spPos = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount; i++) {
      const a = Math.random() * TAU;
      const r = Math.sqrt(Math.random()) * 2.12;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      spPos[i * 3] = x;
      spPos[i * 3 + 1] = groundY(x, z) + 0.02;
      spPos[i * 3 + 2] = z;
    }
    const spGeom = new THREE.BufferGeometry();
    spGeom.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      map: createGlowSprite('#fff4d8'),
      size: 0.075,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.groundSparkles = new THREE.Points(spGeom, spMat);
    this.globeRoot.add(this.groundSparkles);
  }

  _buildTreehouseAndTree() {
    const treeGroup = new THREE.Group();
    treeGroup.position.set(0, 0, -0.22);
    this.globeRoot.add(treeGroup);

    const barkMat = new THREE.MeshStandardMaterial({ map: createBarkTexture(256), roughness: 0.9 });
    const snowMat = new THREE.MeshStandardMaterial({ map: createFeltTexture('#fffaf2', '#eae0d4', 128), roughness: 0.92 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#9c5630', roughness: 0.72 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#5c301a', roughness: 0.8 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#e8ba60', roughness: 0.25, metalness: 0.82 });
    const glowWinMat = new THREE.MeshStandardMaterial({
      color: '#ffe5a3',
      emissive: '#ffaa3b',
      emissiveIntensity: 2.4,
      roughness: 0.18
    });

    // Cozy fairytale treehouse trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 1.04, 24), barkMat);
    trunk.position.y = 0.52;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    treeGroup.add(trunk);

    // Sculpted root buttresses hugging the snow
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.35;
      if (Math.abs(Math.sin(a) - 1) < 0.25) continue; // Keep doorstep clear
      const root = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), barkMat);
      root.scale.set(1.3, 0.75, 0.85);
      root.position.set(Math.cos(a) * 0.52, 0.12, Math.sin(a) * 0.52);
      root.rotation.y = -a;
      treeGroup.add(root);
    }

    // === Glowing Arched Fairy Door (interactive! swings open when clicked!) ===
    const doorAssembly = new THREE.Group();
    doorAssembly.position.set(0, 0.15, 0.50);
    treeGroup.add(doorAssembly);

    // Warm golden interior behind the door
    const archShape = new THREE.Shape();
    archShape.moveTo(-0.15, 0);
    archShape.lineTo(-0.15, 0.28);
    archShape.absarc(0, 0.28, 0.15, Math.PI, 0, true);
    archShape.lineTo(0.15, 0);
    archShape.closePath();

    const innerGlow = new THREE.Mesh(
      new THREE.ShapeGeometry(archShape, 18),
      new THREE.MeshBasicMaterial({ color: '#ffcf73' })
    );
    innerGlow.position.z = -0.015;
    doorAssembly.add(innerGlow);

    // Stone/wood arched frame
    const frameCurve = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.036, 10, 20, Math.PI), darkWoodMat);
    frameCurve.position.set(0, 0.28, 0.015);
    doorAssembly.add(frameCurve);
    [-0.175, 0.175].forEach((fx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.30, 10), darkWoodMat);
      post.position.set(fx, 0.14, 0.015);
      doorAssembly.add(post);
    });
    // Snow arch awning above fairy door
    const doorSnow = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.042, 10, 18, Math.PI), snowMat);
    doorSnow.position.set(0, 0.31, 0.042);
    doorAssembly.add(doorSnow);

    // Hinged door pivot (hinged on left edge x = -0.15)
    this.doorPivot = new THREE.Group();
    this.doorPivot.position.set(-0.15, 0, 0.01);
    doorAssembly.add(this.doorPivot);

    const doorPanel = new THREE.Mesh(
      new THREE.ExtrudeGeometry(archShape, { depth: 0.036, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }),
      woodMat
    );
    doorPanel.position.set(0.15, 0, 0);
    this.doorPivot.add(doorPanel);

    // Brass doorknob
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), brassMat);
    knob.position.set(0.245, 0.21, 0.048);
    this.doorPivot.add(knob);

    // Miniature Christmas wreath on the fairy door!
    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.022, 10, 18),
      new THREE.MeshStandardMaterial({ color: '#2b6b47', roughness: 0.8 })
    );
    wreath.position.set(0.15, 0.29, 0.05);
    this.doorPivot.add(wreath);

    const berryMat = new THREE.MeshStandardMaterial({ color: '#d93842', roughness: 0.3 });
    for (let bi = 0; bi < 5; bi++) {
      const ba = (bi / 5) * TAU;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), berryMat);
      b.position.set(0.15 + Math.cos(ba) * 0.068, 0.29 + Math.sin(ba) * 0.068, 0.072);
      this.doorPivot.add(b);
    }

    // Warm porch light right inside/above the doorway
    this.cottageLight = new THREE.PointLight('#ffaa46', 1.8, 3.2, 1.6);
    this.cottageLight.position.set(0, 0.42, 0.65);
    treeGroup.add(this.cottageLight);

    tagMeshInteractive(doorAssembly, 'fairy-door');

    // === 3 Cozy Glowing Round Cottage Windows ===
    [-1.12, 1.12, Math.PI].forEach((ang) => {
      const win = new THREE.Group();
      const wr = 0.50;
      win.position.set(Math.sin(ang) * wr, 0.48, Math.cos(ang) * wr);
      win.rotation.y = ang;

      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.115, 18), glowWinMat);
      win.add(glass);

      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.024, 10, 20), darkWoodMat);
      frame.position.z = 0.01;
      win.add(frame);

      // Window cross mullions
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.018, 0.018), darkWoodMat);
      m1.position.z = 0.015;
      win.add(m1);
      const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.23, 0.018), darkWoodMat);
      m2.position.z = 0.015;
      win.add(m2);

      // Cute snowy window sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.08), snowMat);
      sill.position.set(0, -0.12, 0.035);
      win.add(sill);

      // Soft warm window halo
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowSprite('#ffbe62'),
          transparent: true,
          opacity: 0.46,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(0.58, 0.58, 1);
      halo.position.z = 0.04;
      win.add(halo);

      treeGroup.add(win);
    });

    // === Playful Red-Brick Chimney poking clearly out of Treehouse Shoulder (interactive -> puffs heart clouds!) ===
    const chimney = new THREE.Group();
    chimney.position.set(-0.78, 1.38, 0.30);
    chimney.rotation.z = 0.18;
    chimney.rotation.x = 0.08;

    const brickMat = new THREE.MeshStandardMaterial({ map: createFeltTexture('#c75240', '#872f22', 128), roughness: 0.82 });
    const chimShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.54, 14), brickMat);
    chimShaft.castShadow = true;
    chimney.add(chimShaft);

    // Decorative brick collar band near chimney top
    const chimCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.09, 14), brickMat);
    chimCollar.position.y = 0.21;
    chimney.add(chimCollar);

    // Thick velvety cream snow cap on chimney rim
    const chimRim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.044, 10, 18), snowMat);
    chimRim.rotation.x = Math.PI / 2;
    chimRim.position.y = 0.265;
    chimney.add(chimRim);

    // Warm cozy fireplace ember glow peeking from inside chimney mouth
    const chimEmber = new THREE.Mesh(
      new THREE.CircleGeometry(0.085, 14),
      new THREE.MeshBasicMaterial({ color: '#ffae4a' })
    );
    chimEmber.rotation.x = -Math.PI / 2;
    chimEmber.position.y = 0.255;
    chimney.add(chimEmber);

    tagMeshInteractive(chimney, 'chimney');
    treeGroup.add(chimney);
    this.chimneyTopLocal = new THREE.Vector3(-0.83, 1.66, 0.09);

    // === Lush 5-Tier Scalloped Evergreen Pine Tree with Whipped-Cream Snow Frosting ===
    const tierSpecs = [
      { y: 1.14, r: 1.08, h: 0.82, lobes: 12, color: '#275c42' },
      { y: 1.62, r: 0.90, h: 0.74, lobes: 11, color: '#2e6b4c' },
      { y: 2.08, r: 0.72, h: 0.66, lobes: 10, color: '#347755' },
      { y: 2.50, r: 0.52, h: 0.56, lobes: 9, color: '#3b845e' },
      { y: 2.86, r: 0.34, h: 0.46, lobes: 8, color: '#439168' }
    ];

    tierSpecs.forEach((ts, idx) => {
      const pineMat = new THREE.MeshStandardMaterial({
        map: createFeltTexture(ts.color, '#1c4430', 128),
        roughness: 0.86,
        metalness: 0.03
      });
      const bough = new THREE.Mesh(createScallopedPineTier(ts.r, ts.h, ts.lobes, false), pineMat);
      bough.position.y = ts.y;
      bough.rotation.y = idx * 0.42;
      bough.castShadow = true;
      bough.receiveShadow = true;
      treeGroup.add(bough);

      // Thick velvety snow frosting draping the upper crown of each tier
      const snowCap = new THREE.Mesh(createScallopedPineTier(ts.r * 0.82, ts.h * 0.62, ts.lobes, true), snowMat);
      snowCap.position.y = ts.y + ts.h * 0.22;
      snowCap.rotation.y = idx * 0.42 + 0.1;
      snowCap.receiveShadow = true;
      treeGroup.add(snowCap);
    });

    // === Spiraling Warm Golden Fairy Light Garland (38 glowing bulbs nestled snugly on pine boughs!) ===
    const lightCount = 38;
    const bulbColors = ['#ffe194', '#ffbe66', '#fff2c9', '#ffa87a', '#ffdd82'];
    const glowTexWarm = createGlowSprite('#ffd074');

    const treeSurfaceRadius = (u) => {
      // Closely matches the 5 tapered pine bough tiers so wire & ornaments hug the foliage
      return 1.02 * (1 - u * 0.78) + 0.035 * Math.sin(u * Math.PI * 5);
    };

    const spiralPoints = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const y = 0.92 + u * 1.98;
      const rad = treeSurfaceRadius(u);
      const ang = u * TAU * 3.8 + 0.5;
      spiralPoints.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
    }
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPoints), 96, 0.011, 6, false),
      new THREE.MeshStandardMaterial({ color: '#c99742', roughness: 0.4, metalness: 0.7 })
    );
    treeGroup.add(wire);

    for (let i = 0; i < lightCount; i++) {
      const u = i / (lightCount - 1);
      const y = 0.93 + u * 1.96;
      const rad = treeSurfaceRadius(u) + 0.018;
      const ang = u * TAU * 3.8 + 0.5;
      const hex = bulbColors[i % bulbColors.length];

      const bulbMat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 1.8,
        roughness: 0.2
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), bulbMat);
      bulb.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      treeGroup.add(bulb);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexWarm,
          color: hex,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(0.24, 0.24, 1);
      halo.position.copy(bulb.position);
      treeGroup.add(halo);

      this.fairyLights.push({ mat: bulbMat, halo, phase: i * 0.55, u });
    }

    // === Glossy Cranberry & Brushed-Gold Ornaments nestled onto boughs ===
    const ornColors = ['#d94048', '#f0bf5a', '#e86a62', '#fff1cc', '#d44858'];
    for (let i = 0; i < 22; i++) {
      const u = 0.08 + (i / 22) * 0.78;
      const y = 0.94 + u * 1.92;
      const rad = treeSurfaceRadius(u) - 0.01;
      const ang = i * 2.39996; // Golden angle distribution!

      const mat = new THREE.MeshStandardMaterial({
        color: ornColors[i % ornColors.length],
        roughness: 0.2,
        metalness: i % 2 === 0 ? 0.25 : 0.72
      });
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.062 - u * 0.018, 14, 12), mat);
      ball.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      ball.castShadow = true;
      treeGroup.add(ball);
    }

    // === Radiant Golden Topper Star (interactive!) ===
    this.starGroup = new THREE.Group();
    this.starGroup.position.set(0, 3.22, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: '#ffe285',
      emissive: '#ffb840',
      emissiveIntensity: 1.35,
      roughness: 0.22,
      metalness: 0.78
    });
    const starMesh = new THREE.Mesh(createStarGeometry(0.23, 0.10, 0.06), starMat);
    this.starGroup.add(starMesh);

    this.starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSprite('#ffe08c'),
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.starHalo.scale.set(1.05, 1.05, 1);
    this.starGroup.add(this.starHalo);

    this.starLight = new THREE.PointLight('#ffd67a', 1.6, 4.2, 1.5);
    this.starGroup.add(this.starLight);

    tagMeshInteractive(this.starGroup, 'tree-star');
    treeGroup.add(this.starGroup);

    // Pre-populate gentle rising chimney smoke puffs
    const smokeMat = new THREE.MeshStandardMaterial({ color: '#fff8ee', roughness: 0.96, transparent: true, opacity: 0.75 });
    for (let i = 0; i < 7; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), smokeMat.clone());
      this.globeRoot.add(puff);
      this.chimneySmoke.push({ mesh: puff, age: i / 7 });
    }
  }

  _buildTrainAndTrack() {
    const trackGroup = new THREE.Group();
    this.globeRoot.add(trackGroup);

    const tieMat = new THREE.MeshStandardMaterial({ color: '#6b3f24', roughness: 0.85 });
    const railMat = new THREE.MeshStandardMaterial({ color: '#d7b068', roughness: 0.3, metalness: 0.82 });

    const trackY = groundY(TRACK_R, 0) + 0.015;

    // 44 miniature wooden railroad sleepers around the circle
    const tieCount = 44;
    for (let i = 0; i < tieCount; i++) {
      const a = (i / tieCount) * TAU;
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.055), tieMat);
      tie.position.set(Math.cos(a) * TRACK_R, trackY, Math.sin(a) * TRACK_R);
      tie.rotation.y = -a;
      tie.receiveShadow = true;
      trackGroup.add(tie);
    }

    // Twin gleaming brass rails
    [TRACK_R - 0.085, TRACK_R + 0.085].forEach((rr) => {
      const rail = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.014, 8, 72), railMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.y = trackY + 0.02;
      trackGroup.add(rail);
    });

    // === Miniature Cranberry-Red Steam Locomotive + 2 Festive Carriages ===
    this.trainBaseY = trackY + 0.032;
    this.trainCars = [];

    const redMat = new THREE.MeshStandardMaterial({ color: '#d43c44', roughness: 0.34, metalness: 0.14 });
    const greenMat = new THREE.MeshStandardMaterial({ color: '#2b6c4a', roughness: 0.42, metalness: 0.1 });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#f7ebd5', roughness: 0.48 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#2d201c', roughness: 0.55, metalness: 0.3 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#eac065', roughness: 0.24, metalness: 0.85 });
    const warmWindowMat = new THREE.MeshStandardMaterial({
      color: '#ffe59c',
      emissive: '#ffb240',
      emissiveIntensity: 2.0,
      roughness: 0.2
    });

    const addWheels = (car, zPositions) => {
      zPositions.forEach((wz) => {
        [-0.092, 0.092].forEach((wx) => {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.024, 14), brassMat);
          w.rotation.z = Math.PI / 2;
          w.position.set(wx, 0.052, wz);
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 10), redMat);
          hub.rotation.z = Math.PI / 2;
          hub.position.copy(w.position);
          car.add(w, hub);
          this.trainWheels.push(w);
        });
      });
    };

    // --- Car 0: Chunky Cute Steam Locomotive ---
    const engine = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.055, 0.42), darkMat);
    chassis.position.set(0, 0.08, 0);
    chassis.castShadow = true;
    engine.add(chassis);

    // Rounded boiler facing +Z
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.25, 18), redMat);
    boiler.rotation.x = Math.PI / 2;
    boiler.position.set(0, 0.175, 0.06);
    boiler.castShadow = true;
    engine.add(boiler);

    // Brass boiler bands
    [0.0, 0.11].forEach((bz) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.097, 0.011, 8, 18), brassMat);
      band.position.set(0, 0.175, bz);
      engine.add(band);
    });

    // Brass steam funnel smokestack
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.03, 0.13, 12), brassMat);
    funnel.position.set(0, 0.295, 0.125);
    engine.add(funnel);
    this.trainFunnel = funnel;

    // Cozy driver cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.20, 0.16), greenMat);
    cab.position.set(0, 0.205, -0.12);
    cab.castShadow = true;
    engine.add(cab);

    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.20), redMat);
    cabRoof.position.set(0, 0.315, -0.12);
    engine.add(cabRoof);

    // Glowing cab side windows
    [-0.105, 0.105].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.085), warmWindowMat);
      w.position.set(wx, 0.22, -0.12);
      w.rotation.y = wx > 0 ? Math.PI / 2 : -Math.PI / 2;
      engine.add(w);
    });

    // Glowing warm headlight + real moving PointLight!
    const lampRim = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.025, 12), brassMat);
    lampRim.rotation.x = Math.PI / 2;
    lampRim.position.set(0, 0.175, 0.195);
    engine.add(lampRim);

    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), warmWindowMat);
    lampBulb.position.set(0, 0.175, 0.208);
    engine.add(lampBulb);

    const headHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSprite('#ffe39c'),
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    headHalo.scale.set(0.28, 0.28, 1);
    headHalo.position.set(0, 0.175, 0.22);
    engine.add(headHalo);

    this.trainHeadlight = new THREE.PointLight('#ffd884', 1.15, 2.2, 1.8);
    this.trainHeadlight.position.set(0, 0.19, 0.32);
    engine.add(this.trainHeadlight);

    // Cute snowplow cowcatcher
    const cow = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.10, 4), brassMat);
    cow.rotation.x = Math.PI / 2;
    cow.rotation.y = Math.PI / 4;
    cow.position.set(0, 0.08, 0.24);
    engine.add(cow);

    addWheels(engine, [-0.12, 0.10]);
    tagMeshInteractive(engine, 'steam-train');
    this.globeRoot.add(engine);
    this.trainCars.push({ group: engine, angleOffset: 0 });

    // --- Car 1: Festive Gift Wagon ---
    const wagon1 = new THREE.Group();
    const bed1 = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.06, 0.30), darkMat);
    bed1.position.y = 0.08;
    wagon1.add(bed1);
    const walls1 = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.09, 0.28), greenMat);
    walls1.position.y = 0.135;
    walls1.castShadow = true;
    wagon1.add(walls1);

    const g1 = createWrappedGift(0.10, 0.10, 0.10, '#e04f56', '#ffd670');
    g1.position.set(-0.02, 0.16, 0.05);
    g1.rotation.y = 0.3;
    wagon1.add(g1);

    const g2 = createWrappedGift(0.085, 0.085, 0.085, '#f2c15a', '#d43f47');
    g2.position.set(0.03, 0.16, -0.06);
    g2.rotation.y = -0.4;
    wagon1.add(g2);

    addWheels(wagon1, [-0.085, 0.085]);
    tagMeshInteractive(wagon1, 'steam-train');
    this.globeRoot.add(wagon1);
    this.trainCars.push({ group: wagon1, angleOffset: -0.27 });

    // --- Car 2: Cream & Gold Star Caboose ---
    const wagon2 = new THREE.Group();
    const bed2 = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.06, 0.28), darkMat);
    bed2.position.y = 0.08;
    wagon2.add(bed2);
    const body2 = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.14, 0.25), creamMat);
    body2.position.y = 0.165;
    body2.castShadow = true;
    wagon2.add(body2);
    const roof2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.032, 0.29), redMat);
    roof2.position.y = 0.245;
    wagon2.add(roof2);

    // Mini golden star badge on caboose roof
    const miniStar = new THREE.Mesh(createStarGeometry(0.065, 0.028, 0.024), brassMat);
    miniStar.position.y = 0.31;
    wagon2.add(miniStar);

    [-0.096, 0.096].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.07), warmWindowMat);
      w.position.set(wx, 0.17, 0);
      w.rotation.y = wx > 0 ? Math.PI / 2 : -Math.PI / 2;
      wagon2.add(w);
    });

    addWheels(wagon2, [-0.08, 0.08]);
    tagMeshInteractive(wagon2, 'steam-train');
    this.globeRoot.add(wagon2);
    this.trainCars.push({ group: wagon2, angleOffset: -0.51 });

    // Trailing cotton train smoke puffs
    const tSmokeMat = new THREE.MeshStandardMaterial({ color: '#fffbf4', roughness: 0.95, transparent: true, opacity: 0.72 });
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), tSmokeMat.clone());
      puff.visible = false;
      this.globeRoot.add(puff);
      this.trainSmoke.push({ mesh: puff, age: i / 6, pos: new THREE.Vector3() });
    }
  }

  _buildCharactersAndProps() {
    // === Hero 1: Cream-White Long-Eared Bunny (Front-Left Center, holding glowing lantern) ===
    this.whiteBunny = createWhiteBunny();
    const wbX = -0.36;
    const wbZ = 0.92;
    this.whiteBunny.root.position.set(wbX, groundY(wbX, wbZ) - 0.01, wbZ);
    this.whiteBunny.root.rotation.y = 0.28;
    this.whiteBunny.root.scale.setScalar(0.68);
    this.globeRoot.add(this.whiteBunny.root);

    // === Hero 2: Cozy Honey Teddy Bear (Front-Right Center, holding steaming hot cocoa) ===
    this.teddyBear = createTeddyBear();
    const tbX = 0.44;
    const tbZ = 0.84;
    this.teddyBear.root.position.set(tbX, groundY(tbX, tbZ) - 0.01, tbZ);
    this.teddyBear.root.rotation.y = -0.34;
    this.teddyBear.root.scale.setScalar(0.72);
    this.globeRoot.add(this.teddyBear.root);

    // === Hero 3: Caramel Baby Bunny (Peeking cheerfully beside gift boxes on left!) ===
    this.brownBunny = createBrownBunny();
    const bbX = -0.94;
    const bbZ = 0.50;
    this.brownBunny.root.position.set(bbX, groundY(bbX, bbZ) - 0.01, bbZ);
    this.brownBunny.root.rotation.y = 0.62;
    this.brownBunny.root.scale.setScalar(0.58);
    this.globeRoot.add(this.brownBunny.root);

    // === Wrapped Gift Clusters around the bunnies & treehouse ===
    const giftSpecs = [
      { x: -0.78, z: 0.16, w: 0.24, h: 0.22, d: 0.24, c: '#d8474f', r: '#f5cb6e', ry: 0.4 },
      { x: -1.04, z: 0.18, w: 0.18, h: 0.16, d: 0.18, c: '#f2c15a', r: '#cc3d46', ry: -0.3 },
      { x: 0.86, z: 0.34, w: 0.22, h: 0.20, d: 0.22, c: '#337a55', r: '#ffd778', ry: -0.5 },
      { x: 0.66, z: 0.20, w: 0.16, h: 0.15, d: 0.16, c: '#e57c6a', r: '#fff4d8', ry: 0.25 }
    ];
    giftSpecs.forEach((gs) => {
      const gift = createWrappedGift(gs.w, gs.h, gs.d, gs.c, gs.r);
      gift.position.set(gs.x, groundY(gs.x, gs.z) - 0.005, gs.z);
      gift.rotation.y = gs.ry;
      this.globeRoot.add(gift);
    });

    // === Vintage Miniature Snowy Streetlamp (Warm glow beside the bear, cleanly separated from Santa hat) ===
    const lampGroup = new THREE.Group();
    const lx = 1.16;
    const lz = 0.54;
    lampGroup.position.set(lx, groundY(lx, lz) - 0.01, lz);
    const ironMat = new THREE.MeshStandardMaterial({ color: '#332824', roughness: 0.48, metalness: 0.65 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.036, 0.92, 10), ironMat);
    post.position.y = 0.46;
    post.castShadow = true;
    lampGroup.add(post);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.022), ironMat);
    arm.position.set(-0.07, 0.89, 0);
    lampGroup.add(arm);

    const lampHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.048, 0.12, 6),
      new THREE.MeshStandardMaterial({ color: '#ffe49e', emissive: '#ffad38', emissiveIntensity: 2.3, roughness: 0.2 })
    );
    lampHead.position.set(-0.14, 0.81, 0);
    lampGroup.add(lampHead);

    const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.065, 6), ironMat);
    lampCap.position.set(-0.14, 0.90, 0);
    lampGroup.add(lampCap);

    const lampSnow = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#fffaf2', roughness: 0.92 })
    );
    lampSnow.scale.set(1.15, 0.48, 1.15);
    lampSnow.position.set(-0.14, 0.935, 0);
    lampGroup.add(lampSnow);

    const lampHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSprite('#ffd078'),
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    lampHalo.scale.set(0.55, 0.55, 1);
    lampHalo.position.set(-0.14, 0.81, 0);
    lampGroup.add(lampHalo);

    this.streetLight = new THREE.PointLight('#ffc364', 1.25, 2.8, 1.7);
    this.streetLight.position.set(-0.14, 0.80, 0);
    lampGroup.add(this.streetLight);
    this.globeRoot.add(lampGroup);

    // === 360° Backyard Cozy Storytelling (Snowman + Miniature Snowy Pine Saplings!) ===
    const snowman = createMiniSnowman();
    const smX = 0.84;
    const smZ = -0.80;
    snowman.position.set(smX, groundY(smX, smZ) - 0.01, smZ);
    snowman.rotation.y = 2.4;
    this.globeRoot.add(snowman);

    [
      { x: -0.96, z: -0.76, s: 1.05 },
      { x: 0.14, z: -1.16, s: 1.18 },
      { x: -1.14, z: -0.20, s: 0.84 }
    ].forEach((p) => {
      const pine = createMiniPine(p.s);
      pine.position.set(p.x, groundY(p.x, p.z) - 0.01, p.z);
      this.globeRoot.add(pine);
    });
  }

  _buildGlassDome() {
    // Custom ultra-clean Crystal Glass Fresnel & Studio Window Reflection Shader
    // Keeps interior 100% razor-sharp while rendering authentic blown-glass curvature & warm rim gleam
    this.glassMat = new THREE.ShaderMaterial({
      uniforms: {
        uRimColorWarm: { value: new THREE.Color('#ffdfad') },
        uRimColorCool: { value: new THREE.Color('#dceaff') },
        uDuskMix: { value: 0.0 }
      },
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vPosWorld;
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vPosWorld = wp.xyz;
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uRimColorWarm;
        uniform vec3 uRimColorCool;
        uniform float uDuskMix;
        varying vec3 vNormalWorld;
        varying vec3 vPosWorld;
        varying vec3 vLocalPos;

        void main() {
          // Clip bottom below walnut collar cleanly
          if (vLocalPos.y < -1.12) discard;

          vec3 N = normalize(vNormalWorld);
          vec3 V = normalize(cameraPosition - vPosWorld);
          float ndotv = clamp(dot(N, V), 0.0, 1.0);

          // Crisp glass Fresnel rim glow
          float fresnel = pow(1.0 - ndotv, 3.1);
          float thinRim = pow(1.0 - ndotv, 6.5);

          // Primary curved upper-left studio window specular highlight
          vec3 L1 = normalize(vec3(-0.58, 0.72, 0.62));
          vec3 H1 = normalize(L1 + V);
          float spec1 = pow(max(dot(N, H1), 0.0), 48.0) * 0.62;
          float softSheen1 = pow(max(dot(N, H1), 0.0), 9.0) * 0.11;

          // Secondary warm candle specular gleam on right edge
          vec3 L2 = normalize(vec3(0.75, 0.25, 0.55));
          vec3 H2 = normalize(L2 + V);
          float spec2 = pow(max(dot(N, H2), 0.0), 34.0) * 0.34;

          vec3 rimCol = mix(uRimColorCool, uRimColorWarm, smoothstep(-0.3, 0.6, N.x + N.y * 0.4) * 0.65 + uDuskMix * 0.35);
          vec3 color = rimCol * (fresnel * 0.48 + thinRim * 0.55)
                     + vec3(1.0, 0.98, 0.93) * (spec1 + softSheen1)
                     + vec3(1.0, 0.84, 0.62) * spec2;

          float alpha = clamp(fresnel * 0.34 + thinRim * 0.45 + spec1 * 0.78 + spec2 * 0.5 + softSheen1 * 0.45, 0.0, 0.72);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide
    });

    const dome = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_R, 64, 48), this.glassMat);
    dome.position.y = GLOBE_CENTER_Y;
    dome.renderOrder = 10;
    this.globeRoot.add(dome);
  }

  _buildSnowSystem() {
    this.snowCount = 520;
    const positions = new Float32Array(this.snowCount * 3);
    this.snowData = [];

    for (let i = 0; i < this.snowCount; i++) {
      // Uniform random point inside the upper spherical cavity
      const p = this._randomPointInGlobe();
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      this.snowData.push({
        vx: (Math.random() - 0.5) * 0.08,
        vy: -(0.18 + Math.random() * 0.24),
        vz: (Math.random() - 0.5) * 0.08,
        baseFall: 0.16 + Math.random() * 0.22,
        phase: Math.random() * TAU
      });
    }

    this.snowGeom = new THREE.BufferGeometry();
    this.snowGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const snowMat = new THREE.PointsMaterial({
      map: createSnowflakeSprite(),
      color: '#fffcf6',
      size: 0.095,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.snowPoints = new THREE.Points(this.snowGeom, snowMat);
    this.snowPoints.renderOrder = 6;
    this.globeRoot.add(this.snowPoints);
  }

  _randomPointInGlobe(nearTop = false) {
    for (let tries = 0; tries < 20; tries++) {
      const x = (Math.random() * 2 - 1) * 2.35;
      const y = nearTop
        ? 2.25 + Math.random() * 1.25
        : 0.15 + Math.random() * 3.35;
      const z = (Math.random() * 2 - 1) * 2.35;
      const dx = x;
      const dy = y - GLOBE_CENTER_Y;
      const dz = z;
      if (dx * dx + dy * dy + dz * dz < 2.36 * 2.36 && y > groundY(x, z) + 0.08) {
        return { x, y, z };
      }
    }
    return { x: 0, y: 2.8, z: 0 };
  }

  _buildAmbientBokeh() {
    // Warm golden floating bokeh orbs outside the snow globe
    const count = 48;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU;
      const r = 4.6 + Math.random() * 6.5;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -1.2 + Math.random() * 6.5;
      pos[i * 3 + 2] = Math.sin(a) * r - 2.2;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map: createGlowSprite('#ffcb77'),
      size: 0.42,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.outerBokeh = new THREE.Points(geom, mat);
    this.scene.add(this.outerBokeh);
  }

  _initInteraction() {
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let pointerDown = false;
    let fastFlickAccum = 0;
    let lastMoveX = 0;

    this.canvas.addEventListener('pointerdown', (e) => {
      pointerDown = true;
      downX = lastMoveX = e.clientX;
      downY = e.clientY;
      fastFlickAccum = 0;
      this.canvas.classList.add('dragging');
      this.controls.autoRotate = false;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (pointerDown) {
        const dx = Math.abs(e.clientX - lastMoveX);
        lastMoveX = e.clientX;
        fastFlickAccum = fastFlickAccum * 0.85 + dx;
      } else {
        // Hover cursor highlight on clickable fairytale toys
        const hit = this._pickInteractive();
        this.canvas.classList.toggle('interactive-hover', Boolean(hit));
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!pointerDown) return;
      pointerDown = false;
      this.canvas.classList.remove('dragging');
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist < 9) {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        const hit = this._pickInteractive();
        if (hit) {
          this._handleInteractiveClick(hit.id, hit.point);
        }
      }
      // Resume subtle showcase rotation after a calm pause
      clearTimeout(this._autoResumeTimer);
      this._autoResumeTimer = setTimeout(() => {
        this.controls.autoRotate = true;
      }, 6500);
    });
  }

  _pickInteractive() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.globeRoot.children, true);
    for (let i = 0; i < hits.length; i++) {
      const id = hits[i].object.userData && hits[i].object.userData.interactive;
      if (id) {
        return { id, point: hits[i].point };
      }
    }
    return null;
  }

  _handleInteractiveClick(id, worldPoint) {
    if (id === 'white-bunny') {
      this.whiteBunny.triggerJoy();
      this._spawnFloatingSprites(worldPoint.clone().add(new THREE.Vector3(0, 0.35, 0)), 'heart', 6);
    } else if (id === 'brown-bunny') {
      this.brownBunny.triggerJoy();
      this._spawnFloatingSprites(worldPoint.clone().add(new THREE.Vector3(0, 0.3, 0)), 'heart', 5);
    } else if (id === 'teddy-bear') {
      this.teddyBear.triggerJoy();
      this._spawnFloatingSprites(worldPoint.clone().add(new THREE.Vector3(0, 0.42, 0)), 'star', 6);
    } else if (id === 'chimney') {
      const top = this.chimneyTopLocal.clone();
      this._spawnFloatingSprites(top, 'heart', 8, true);
    } else if (id === 'steam-train') {
      this.trainBoost = 1.6;
      this._spawnFloatingSprites(worldPoint.clone().add(new THREE.Vector3(0, 0.32, 0)), 'star', 5);
    } else if (id === 'fairy-door') {
      this.doorOpenTarget = 1;
      this._spawnFloatingSprites(new THREE.Vector3(0, 0.45, 0.42), 'star', 8);
    } else if (id === 'wind-key') {
      this.windUp();
    } else if (id === 'tree-star') {
      this.starPulse = 1.0;
      this._spawnFloatingSprites(new THREE.Vector3(0, 3.22, -0.22), 'star', 10);
    }

    if (this.callbacks.onInteract) {
      this.callbacks.onInteract(id);
    }
  }

  _spawnFloatingSprites(origin, kind = 'heart', count = 6, fromChimney = false) {
    const tex = kind === 'heart'
      ? createHeartSprite(fromChimney ? '#ffb2be' : '#ff94a6')
      : createGlowSprite('#ffe08c');

    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: kind === 'star' ? THREE.AdditiveBlending : THREE.NormalBlending
      });
      const sp = new THREE.Sprite(mat);
      sp.position.copy(origin);
      const baseScale = kind === 'heart' ? 0.18 + Math.random() * 0.1 : 0.22 + Math.random() * 0.12;
      sp.scale.setScalar(baseScale);
      sp.renderOrder = 8;
      this.globeRoot.add(sp);

      const ang = Math.random() * TAU;
      const spread = fromChimney ? 0.24 : 0.45;
      this.floatingEffects.push({
        sprite: sp,
        vx: Math.cos(ang) * spread * (0.4 + Math.random() * 0.7),
        vy: 0.48 + Math.random() * 0.45,
        vz: Math.sin(ang) * spread * (0.4 + Math.random() * 0.7),
        age: 0,
        life: 1.3 + Math.random() * 0.65,
        baseScale
      });
    }
  }

  // === Public Actions ===

  windUp() {
    this.windEnergy = Math.min(1, this.windEnergy + 0.36);
    this.keySpinQueue += Math.PI * 2;
    this.trainBoost = Math.max(this.trainBoost, 0.9);
    this.starPulse = 0.8;
    return this.windEnergy;
  }

  shakeGlobe() {
    // Satisfying spring rock + 3D snow vortex explosion!
    this.shakeVelZ += (Math.random() < 0.5 ? 1 : -1) * 2.5;
    this.shakeVelX += (Math.random() - 0.5) * 1.4;

    const posAttr = this.snowGeom.attributes.position;
    for (let i = 0; i < this.snowCount; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const r = Math.max(0.15, Math.hypot(x, z));
      const tx = -z / r;
      const tz = x / r;
      const d = this.snowData[i];
      const swirl = 1.6 + Math.random() * 1.8;
      d.vx = tx * swirl + (Math.random() - 0.5) * 1.1;
      d.vy = 1.2 + Math.random() * 2.2;
      d.vz = tz * swirl + (Math.random() - 0.5) * 1.1;
    }

    // All three cute friends bounce in delight!
    this.whiteBunny.triggerJoy();
    this.brownBunny.triggerJoy();
    this.teddyBear.triggerJoy();
  }

  setTheme(themeName) {
    this.theme = themeName === 'dusk' ? 'dusk' : 'night';
  }

  setDoorOpen(isOpen) {
    this.doorOpenTarget = isOpen ? 1 : 0;
  }

  setNameplateText(text) {
    const newTex = createNameplateTexture(text || 'Merry Christmas');
    if (this.nameplateMat.map) this.nameplateMat.map.dispose();
    this.nameplateMat.map = newTex;
    this.nameplateMat.needsUpdate = true;
  }

  pulseMusicBeat() {
    this.musicPulse = 1.0;
  }

  getWindEnergy() {
    return this.windEnergy;
  }

  renderNow() {
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);

    this.camera.aspect = aspect;
    // Generous framing so the entire snow globe (star, walnut pedestal, engraved nameplate & right brass key)
    // sits cleanly between the top header and bottom control dock on every screen ratio
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfTanV = Math.tan(vFovRad / 2);
    // Reserve ~34% vertical breathing room for header + bottom dock (globe height ~5.0 -> visible height ~7.85)
    const distForHeight = 3.98 / halfTanV;
    // Reserve comfortable horizontal margin including right brass wind-up key (span ~6.4)
    const distForWidth = 3.35 / (halfTanV * Math.max(0.55, aspect));
    const idealDist = Math.max(distForHeight, distForWidth);

    const curDir = this.camera.position.clone().sub(this.controls.target).normalize();
    if (curDir.lengthSq() < 0.001) curDir.set(0.04, 0.14, 1).normalize();
    this.camera.position.copy(this.controls.target).addScaledVector(curDir, idealDist);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _animate(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.time += dt;
    const t = this.time;

    // Smooth music-box wind-up energy decay (keeps gently running at minimum idle ambiance)
    this.windEnergy = Math.max(0.18, this.windEnergy - dt * 0.011);
    this.musicPulse = Math.max(0, this.musicPulse - dt * 3.4);
    this.trainBoost = Math.max(0, this.trainBoost - dt * 0.7);
    this.starPulse = Math.max(0, this.starPulse - dt * 1.6);

    // Smooth theme lighting transition (Cozy Fireplace Night <-> Rose-Peach Fairy Dusk)
    const targetTheme = this.theme === 'dusk' ? 1 : 0;
    this.themeBlend += (targetTheme - this.themeBlend) * Math.min(1, dt * 2.5);
    this.glassMat.uniforms.uDuskMix.value = this.themeBlend;

    this.hemiLight.color.set('#fff2dc').lerp(new THREE.Color('#ffe1d8'), this.themeBlend);
    this.hemiLight.groundColor.set('#4b2a20').lerp(new THREE.Color('#6b4150'), this.themeBlend);
    this.hemiLight.intensity = 0.95 + this.themeBlend * 0.35;

    this.keyLight.color.set('#ffdfad').lerp(new THREE.Color('#ffd3a8'), this.themeBlend);
    this.keyLight.intensity = 1.85 + this.themeBlend * 0.25;

    this.rimLight.color.set('#9ec2f5').lerp(new THREE.Color('#ffacc2'), this.themeBlend);
    this.rimLight.intensity = 0.85 + this.themeBlend * 0.45;

    // Spring-damped snow globe shake physics
    const springK = 36;
    const damping = 5.4;
    this.shakeVelZ += (-springK * this.shakeRotZ - damping * this.shakeVelZ) * dt;
    this.shakeRotZ += this.shakeVelZ * dt;
    this.shakeVelX += (-springK * this.shakeRotX - damping * this.shakeVelX) * dt;
    this.shakeRotX += this.shakeVelX * dt;
    this.globeRoot.rotation.z = this.shakeRotZ;
    this.globeRoot.rotation.x = this.shakeRotX;

    // Brass wind-up key rotation (fast wind forward + slow unwind while playing)
    if (this.keySpinQueue > 0.01) {
      const step = Math.min(this.keySpinQueue, dt * 11.5);
      this.windKeySpinner.rotation.x += step;
      this.keySpinQueue -= step;
    } else if (this.windEnergy > 0.2) {
      this.windKeySpinner.rotation.x -= dt * 0.45 * this.windEnergy;
    }

    // Hinged fairy door animation
    this.doorOpenAmount += (this.doorOpenTarget - this.doorOpenAmount) * Math.min(1, dt * 4.5);
    this.doorPivot.rotation.y = -this.doorOpenAmount * 1.28;
    this.cottageLight.intensity = 1.65 + this.doorOpenAmount * 1.45 + Math.sin(t * 5.2) * 0.14;

    // Tree topper star gentle spin & golden glow pulse
    this.starGroup.rotation.y = t * 0.55;
    const starGlowScale = 1.05 + Math.sin(t * 2.5) * 0.09 + this.musicPulse * 0.18 + this.starPulse * 0.55;
    this.starHalo.scale.set(starGlowScale, starGlowScale, 1);
    this.starLight.intensity = 1.45 + this.musicPulse * 0.55 + this.starPulse * 1.5;

    // Fairy string lights breathing warmly in sequence
    for (let i = 0; i < this.fairyLights.length; i++) {
      const fl = this.fairyLights[i];
      const wave = 0.5 + 0.5 * Math.sin(t * 2.6 - fl.u * 7.5 + fl.phase * 0.3);
      const glow = 0.9 + wave * 1.15 + this.musicPulse * 0.55;
      fl.mat.emissiveIntensity = glow;
      const hs = 0.19 + wave * 0.09 + this.musicPulse * 0.05;
      fl.halo.scale.set(hs, hs, 1);
      fl.halo.material.opacity = 0.45 + wave * 0.35;
    }

    // Miniature steam train gliding smoothly along circular wooden track
    const trainSpeed = (0.28 + this.windEnergy * 0.48 + this.trainBoost * 0.65);
    this.trainAngle += dt * trainSpeed;
    this.trainCars.forEach((car) => {
      const a = this.trainAngle + car.angleOffset;
      const x = Math.cos(a) * TRACK_R;
      const z = Math.sin(a) * TRACK_R;
      car.group.position.set(x, this.trainBaseY, z);
      // Align car tangent to circular track (moving in +angle direction)
      car.group.rotation.y = -a;
    });
    this.trainWheels.forEach((w) => {
      w.rotation.x += dt * trainSpeed * 6.5;
    });

    // Trailing train cotton steam puffs
    const engineAngle = this.trainAngle;
    const funnelWorldX = Math.cos(engineAngle) * TRACK_R - Math.sin(engineAngle) * 0.125;
    const funnelWorldZ = Math.sin(engineAngle) * TRACK_R + Math.cos(engineAngle) * 0.125;
    this.trainSmoke.forEach((s) => {
      s.age += dt * (0.75 + trainSpeed * 0.45);
      if (s.age >= 1) {
        s.age -= 1;
        s.pos.set(funnelWorldX, this.trainBaseY + 0.37, funnelWorldZ);
        s.mesh.visible = true;
      }
      if (s.mesh.visible) {
        s.mesh.position.set(
          s.pos.x + Math.sin(t * 2 + s.age * 5) * 0.03,
          s.pos.y + s.age * 0.42,
          s.pos.z + Math.cos(t * 2 + s.age * 5) * 0.03
        );
        s.mesh.scale.setScalar(0.55 + s.age * 1.4);
        s.mesh.material.opacity = Math.sin(s.age * Math.PI) * 0.56;
      }
    });

    // Chimney cotton-cloud smoke puffs
    this.chimneySmoke.forEach((s) => {
      s.age = (s.age + dt * 0.32) % 1;
      const u = s.age;
      s.mesh.position.set(
        this.chimneyTopLocal.x - u * 0.14 + Math.sin(t * 1.6 + u * 6) * 0.04,
        this.chimneyTopLocal.y + u * 0.72,
        this.chimneyTopLocal.z + Math.cos(t * 1.4 + u * 5) * 0.04
      );
      s.mesh.scale.setScalar(0.65 + u * 1.35);
      s.mesh.material.opacity = Math.sin(u * Math.PI) * 0.65;
    });

    // Cute heroes alive animations!
    this.whiteBunny.update(t, dt, this.musicPulse);
    this.brownBunny.update(t, dt, this.musicPulse);
    this.teddyBear.update(t, dt, this.musicPulse);

    // 3D Snow Physics strictly contained inside glass sphere
    const posAttr = this.snowGeom.attributes.position;
    const maxR = 2.38;
    for (let i = 0; i < this.snowCount; i++) {
      const d = this.snowData[i];
      let x = posAttr.getX(i);
      let y = posAttr.getY(i);
      let z = posAttr.getZ(i);

      // Smoothly damp swirl velocity back to calm falling winter snow
      d.vx += (Math.sin(t * 0.7 + d.phase) * 0.09 - d.vx) * Math.min(1, dt * 1.6);
      d.vz += (Math.cos(t * 0.65 + d.phase) * 0.09 - d.vz) * Math.min(1, dt * 1.6);
      d.vy += (-d.baseFall - d.vy) * Math.min(1, dt * 1.4);

      x += d.vx * dt;
      y += d.vy * dt;
      z += d.vz * dt;

      // Keep inside glass sphere boundary
      const dy = y - GLOBE_CENTER_Y;
      const dist = Math.sqrt(x * x + dy * dy + z * z);
      if (dist > maxR) {
        const s = (maxR - 0.02) / dist;
        x *= s;
        y = GLOBE_CENTER_Y + dy * s;
        z *= s;
        d.vx *= -0.35;
        d.vz *= -0.35;
      }

      // Respawn softly near top of dome once snow settles on the ground
      if (y < groundY(x, z) + 0.05) {
        const p = this._randomPointInGlobe(true);
        x = p.x;
        y = p.y;
        z = p.z;
        d.vy = -d.baseFall;
      }

      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;

    // Update floating 3D heart/star click reactions
    for (let i = this.floatingEffects.length - 1; i >= 0; i--) {
      const ef = this.floatingEffects[i];
      ef.age += dt;
      if (ef.age >= ef.life) {
        this.globeRoot.remove(ef.sprite);
        ef.sprite.material.dispose();
        this.floatingEffects.splice(i, 1);
        continue;
      }
      const p = ef.age / ef.life;
      ef.sprite.position.x += ef.vx * dt;
      ef.sprite.position.y += ef.vy * dt;
      ef.sprite.position.z += ef.vz * dt;
      ef.vx *= 0.97;
      ef.vz *= 0.97;
      const sc = ef.baseScale * (0.65 + Math.sin(p * Math.PI) * 0.65);
      ef.sprite.scale.setScalar(sc);
      ef.sprite.material.opacity = Math.sin(p * Math.PI);
    }

    // Gentle drift of outer golden bokeh orbs
    this.outerBokeh.rotation.y = t * 0.03;

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    requestAnimationFrame(this._animate);
  }
}
