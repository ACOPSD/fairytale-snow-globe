import * as THREE from 'three';
import { createFeltTexture, createGlowSprite } from './textures.js';

function tagInteractive(root, id) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.interactive = id;
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function createCuteEye(radius = 0.042) {
  const g = new THREE.Group();
  const eyeMat = new THREE.MeshStandardMaterial({
    color: '#1b110d',
    roughness: 0.08,
    metalness: 0.1
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 16), eyeMat);
  ball.scale.set(0.95, 1.08, 0.72);
  g.add(ball);

  // Two crisp specular catchlights so eyes look genuinely alive & storybook-cute
  const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const bigDot = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.34, 10, 10), shineMat);
  bigDot.position.set(-radius * 0.28, radius * 0.28, radius * 0.56);
  g.add(bigDot);

  const smallDot = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.16, 8, 8), shineMat);
  smallDot.position.set(radius * 0.25, -radius * 0.22, radius * 0.62);
  g.add(smallDot);

  return g;
}

function createSmileMesh(color = '#5c3324', scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
  // Cute tiny "ω" cat/bunny smile made of two gentle curved arcs
  [-1, 1].forEach((side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.022 * scale, -0.016 * scale, 0.004 * scale),
      new THREE.Vector3(side * 0.046 * scale, -0.003 * scale, -0.004 * scale)
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.0065 * scale, 8, false), mat);
    g.add(tube);
  });
  return g;
}

function createKnittedScarf(mainColor, accentColor) {
  const scarf = new THREE.Group();
  const tex = createFeltTexture(mainColor, accentColor, 128);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0.02 });
  const pomMat = new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.92 });

  // Cozy neck collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.058, 14, 28), mat);
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(1.05, 1.0, 0.9);
  scarf.add(collar);

  // Knot lump at front-right
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), mat);
  knot.position.set(0.08, -0.015, 0.195);
  knot.scale.set(1.1, 0.88, 0.85);
  scarf.add(knot);

  // Two draped scarf tails with cute pom-pom tips
  const tailCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, -0.02, 0.21),
    new THREE.Vector3(0.13, -0.14, 0.235),
    new THREE.Vector3(0.17, -0.26, 0.205)
  ]);
  const tail1 = new THREE.Mesh(new THREE.TubeGeometry(tailCurve1, 12, 0.036, 10, false), mat);
  tail1.scale.set(1.15, 1, 0.65);
  scarf.add(tail1);

  const pom1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), pomMat);
  pom1.position.set(0.195, -0.275, 0.138);
  scarf.add(pom1);

  const tailCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.06, -0.02, 0.21),
    new THREE.Vector3(0.02, -0.13, 0.245),
    new THREE.Vector3(-0.01, -0.22, 0.22)
  ]);
  const tail2 = new THREE.Mesh(new THREE.TubeGeometry(tailCurve2, 10, 0.033, 10, false), mat);
  tail2.scale.set(1.15, 1, 0.65);
  scarf.add(tail2);

  const pom2 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), pomMat);
  pom2.position.set(-0.012, -0.235, 0.145);
  scarf.add(pom2);

  return scarf;
}

/**
 * Hero 1: Cream-White Long-Eared Bunny holding a warm brass fairy lantern
 */
export function createWhiteBunny() {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const furTex = createFeltTexture('#fff8f0', '#ead8c5', 256);
  const furMat = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.9, metalness: 0.02 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.94 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: '#ffb9c7', roughness: 0.85 });
  const blushMat = new THREE.MeshStandardMaterial({ color: '#ff96a8', roughness: 0.82, transparent: true, opacity: 0.72 });
  const noseMat = new THREE.MeshStandardMaterial({ color: '#f27f97', roughness: 0.5 });

  // Plump pear-shaped sitting body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.275, 28, 24), furMat);
  torso.position.set(0, 0.27, 0);
  torso.scale.set(1.02, 1.08, 0.95);
  bodyGroup.add(torso);

  // Soft white belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 18), bellyMat);
  belly.position.set(0, 0.25, 0.145);
  belly.scale.set(0.95, 1.05, 0.68);
  bodyGroup.add(belly);

  // Fluffy pom-pom bunny tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), bellyMat);
  tail.position.set(0, 0.17, -0.255);
  bodyGroup.add(tail);

  // Cute sitting feet with pink paw pads
  [-1, 1].forEach((side) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), furMat);
    foot.position.set(side * 0.155, 0.075, 0.17);
    foot.scale.set(0.88, 0.68, 1.25);
    foot.rotation.y = side * 0.24;
    bodyGroup.add(foot);

    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), innerEarMat);
    pad.position.set(side * 0.175, 0.072, 0.272);
    pad.scale.set(0.9, 0.75, 0.35);
    bodyGroup.add(pad);
  });

  // Left arm (waves cheerfully)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.22, 0.38, 0.06);
  const leftArm = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), furMat);
  leftArm.scale.set(0.75, 1.35, 0.78);
  leftArm.position.set(-0.04, -0.07, 0.04);
  leftArm.rotation.z = 0.32;
  leftArmPivot.add(leftArm);
  bodyGroup.add(leftArmPivot);

  // Right arm holding a tiny glowing antique brass lantern!
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.22, 0.38, 0.08);
  const rightArm = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), furMat);
  rightArm.scale.set(0.75, 1.35, 0.78);
  rightArm.position.set(0.05, -0.05, 0.08);
  rightArm.rotation.set(-0.45, 0, -0.35);
  rightArmPivot.add(rightArm);

  // Miniature handheld warm lantern
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(0.11, -0.04, 0.19);
  const brassMat = new THREE.MeshStandardMaterial({ color: '#e0ae52', roughness: 0.3, metalness: 0.78 });
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 8, 16, Math.PI), brassMat);
  handle.position.y = 0.065;
  lanternGroup.add(handle);

  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.055, 8), brassMat);
  lCap.position.y = 0.045;
  lanternGroup.add(lCap);

  const lGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.042, 0.095, 8),
    new THREE.MeshStandardMaterial({
      color: '#ffe39c',
      emissive: '#ffad3b',
      emissiveIntensity: 2.2,
      roughness: 0.2
    })
  );
  lGlass.position.y = -0.025;
  lanternGroup.add(lGlass);

  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.024, 8), brassMat);
  lBase.position.y = -0.08;
  lanternGroup.add(lBase);

  const lanternGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowSprite('#ffcf75'),
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  lanternGlow.scale.set(0.42, 0.42, 1);
  lanternGlow.position.y = -0.02;
  lanternGroup.add(lanternGlow);

  const lanternLight = new THREE.PointLight('#ffbd59', 1.35, 1.9, 1.8);
  lanternLight.position.set(0, -0.02, 0.02);
  lanternGroup.add(lanternLight);

  rightArmPivot.add(lanternGroup);
  bodyGroup.add(rightArmPivot);

  // Cozy cranberry red knitted scarf
  const scarf = createKnittedScarf('#d6454c', '#9c262d');
  scarf.position.set(0, 0.50, 0.01);
  bodyGroup.add(scarf);

  // Adorable chubby Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0.02);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.285, 30, 26), furMat);
  head.scale.set(1.08, 0.96, 0.98);
  headGroup.add(head);

  // Plump cheeks subtle puff
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), furMat);
    cheek.position.set(side * 0.16, -0.06, 0.14);
    cheek.scale.set(1.15, 0.85, 0.9);
    headGroup.add(cheek);
  });

  // Glossy eyes with catchlights
  const leftEye = createCuteEye(0.044);
  leftEye.position.set(-0.125, -0.005, 0.258);
  headGroup.add(leftEye);

  const rightEye = createCuteEye(0.044);
  rightEye.position.set(0.125, -0.005, 0.258);
  headGroup.add(rightEye);

  // Rosy coral cheek blushes
  const blushes = [];
  [-1, 1].forEach((side) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), blushMat.clone());
    blush.position.set(side * 0.195, -0.068, 0.215);
    blush.scale.set(1.15, 0.72, 0.35);
    blush.rotation.y = side * 0.42;
    headGroup.add(blush);
    blushes.push(blush);
  });

  // Tiny pink triangle-ish nose & cute ω smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), noseMat);
  nose.position.set(0, -0.048, 0.282);
  nose.scale.set(1.2, 0.85, 0.8);
  headGroup.add(nose);

  const smile = createSmileMesh('#6e3a2c', 1.05);
  smile.position.set(0, -0.082, 0.276);
  headGroup.add(smile);

  // Left upright plush bunny ear
  const leftEarPivot = new THREE.Group();
  leftEarPivot.position.set(-0.115, 0.23, -0.01);
  leftEarPivot.rotation.set(0.06, 0.08, 0.14);
  const leftEarOuter = new THREE.Mesh(new THREE.SphereGeometry(0.092, 20, 18), furMat);
  leftEarOuter.scale.set(0.88, 2.55, 0.58);
  leftEarOuter.position.y = 0.20;
  leftEarPivot.add(leftEarOuter);

  const leftEarInner = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), innerEarMat);
  leftEarInner.scale.set(0.75, 2.35, 0.32);
  leftEarInner.position.set(0, 0.195, 0.032);
  leftEarPivot.add(leftEarInner);
  headGroup.add(leftEarPivot);

  // Right adorably half-floppy bunny ear (segmented for extra storybook charm!)
  const rightEarPivot = new THREE.Group();
  rightEarPivot.position.set(0.115, 0.23, -0.01);
  rightEarPivot.rotation.set(0.06, -0.08, -0.14);

  const rightEarBase = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 16), furMat);
  rightEarBase.scale.set(0.88, 1.5, 0.58);
  rightEarBase.position.y = 0.11;
  rightEarPivot.add(rightEarBase);

  const rightEarTipPivot = new THREE.Group();
  rightEarTipPivot.position.set(0.02, 0.21, 0.01);
  rightEarTipPivot.rotation.set(0.32, 0, -0.95);
  const rightEarTip = new THREE.Mesh(new THREE.SphereGeometry(0.084, 18, 16), furMat);
  rightEarTip.scale.set(0.85, 1.72, 0.54);
  rightEarTip.position.y = 0.12;
  rightEarTipPivot.add(rightEarTip);

  const rightEarTipInner = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), innerEarMat);
  rightEarTipInner.scale.set(0.72, 1.5, 0.3);
  rightEarTipInner.position.set(0, 0.115, 0.028);
  rightEarTipPivot.add(rightEarTipInner);

  rightEarPivot.add(rightEarTipPivot);
  headGroup.add(rightEarPivot);

  tagInteractive(root, 'white-bunny');

  const animState = { hopTimer: 0, blinkTimer: 1.8, earFlickTimer: 2.5 };

  return {
    root,
    lanternLight,
    lanternGlow,
    triggerJoy() {
      animState.hopTimer = 1.0;
    },
    update(t, dt, musicPulse = 0) {
      // Gentle breathing + music sway
      const breathe = 1 + Math.sin(t * 2.4) * 0.018;
      let hopY = 0;
      let waveExtra = 0;
      let joyBoost = 0;

      if (animState.hopTimer > 0) {
        animState.hopTimer = Math.max(0, animState.hopTimer - dt * 1.15);
        const p = 1 - animState.hopTimer;
        hopY = Math.abs(Math.sin(p * Math.PI * 2)) * 0.24 * (1 - p * 0.35);
        waveExtra = Math.sin(p * Math.PI * 6) * 0.65;
        joyBoost = Math.sin(p * Math.PI);
      }

      bodyGroup.position.y = hopY;
      bodyGroup.scale.set(1 / Math.sqrt(breathe), breathe + joyBoost * 0.06, 1 / Math.sqrt(breathe));
      bodyGroup.rotation.z = Math.sin(t * 1.55) * 0.045 * (1 + musicPulse * 0.6);

      // Head affectionate tilt
      headGroup.rotation.z = Math.sin(t * 1.1 + 0.5) * 0.065;
      headGroup.rotation.y = Math.sin(t * 0.72) * 0.14;
      headGroup.rotation.x = Math.sin(t * 1.3) * 0.04 - joyBoost * 0.12;

      // Ear twitch & floppy bounce
      animState.earFlickTimer -= dt;
      if (animState.earFlickTimer <= 0) animState.earFlickTimer = 2.6 + Math.random() * 3.0;
      const flick = animState.earFlickTimer < 0.24 ? Math.sin((animState.earFlickTimer / 0.24) * Math.PI) * 0.26 : 0;

      leftEarPivot.rotation.z = 0.14 + Math.sin(t * 1.9) * 0.05 + flick + joyBoost * 0.2;
      rightEarTipPivot.rotation.z = -0.95 + Math.sin(t * 2.1 + 0.4) * 0.09 + hopY * 1.4;

      // Arms & swinging lantern
      leftArmPivot.rotation.z = 0.12 + Math.sin(t * 2.0) * 0.08 + waveExtra;
      rightArmPivot.rotation.x = Math.sin(t * 1.7) * 0.06 - joyBoost * 0.25;
      lanternGroup.rotation.z = Math.sin(t * 2.4) * 0.11;
      lanternLight.intensity = 1.25 + Math.sin(t * 7.5) * 0.14 + Math.sin(t * 3.1) * 0.1;

      // Periodic natural eye blinks
      animState.blinkTimer -= dt;
      if (animState.blinkTimer <= 0) animState.blinkTimer = 2.4 + Math.random() * 2.8;
      const blinkScale = animState.blinkTimer < 0.13 ? 0.12 : 1.0;
      leftEye.scale.y = blinkScale;
      rightEye.scale.y = blinkScale;

      // Blushes glow slightly warmer when happy
      blushes.forEach((b) => {
        b.material.opacity = 0.7 + joyBoost * 0.28;
      });
    }
  };
}

/**
 * Hero 2: Caramel Baby Bunny with golden-red festive ribbon peeking beside gifts
 */
export function createBrownBunny() {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const furTex = createFeltTexture('#c98e5e', '#9e663b', 256);
  const furMat = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.91 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fbf0e1', roughness: 0.92 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: '#f3b2be', roughness: 0.85 });
  const blushMat = new THREE.MeshStandardMaterial({ color: '#ff8e9e', roughness: 0.85, transparent: true, opacity: 0.72 });
  const noseMat = new THREE.MeshStandardMaterial({ color: '#5c3020', roughness: 0.48 });

  // Chubby round body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), furMat);
  torso.position.set(0, 0.23, 0);
  torso.scale.set(1.06, 1.04, 0.96);
  bodyGroup.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 16), creamMat);
  belly.position.set(0, 0.22, 0.125);
  belly.scale.set(0.95, 1.02, 0.68);
  bodyGroup.add(belly);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), creamMat);
  tail.position.set(0, 0.14, -0.225);
  bodyGroup.add(tail);

  // Stubby paws & feet
  [-1, 1].forEach((side) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), furMat);
    foot.position.set(side * 0.13, 0.065, 0.15);
    foot.scale.set(0.88, 0.68, 1.2);
    bodyGroup.add(foot);
  });

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.19, 0.32, 0.06);
  const lArm = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), furMat);
  lArm.scale.set(0.75, 1.28, 0.75);
  lArm.position.set(-0.03, -0.05, 0.04);
  leftArmPivot.add(lArm);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.19, 0.32, 0.06);
  const rArm = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), furMat);
  rArm.scale.set(0.75, 1.28, 0.75);
  rArm.position.set(0.03, -0.05, 0.04);
  rightArmPivot.add(rArm);
  bodyGroup.add(rightArmPivot);

  // Cute golden mustard bowtie
  const bowMat = new THREE.MeshStandardMaterial({ color: '#f0b84b', roughness: 0.65 });
  const bow = new THREE.Group();
  bow.position.set(0, 0.42, 0.18);
  [-1, 1].forEach((s) => {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), bowMat);
    wing.position.set(s * 0.055, 0, 0);
    wing.scale.set(1.2, 0.85, 0.55);
    wing.rotation.z = s * 0.25;
    bow.add(wing);
  });
  bow.add(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), bowMat));
  bodyGroup.add(bow);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0.02);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.255, 26, 22), furMat);
  head.scale.set(1.08, 0.96, 0.98);
  headGroup.add(head);

  const leftEye = createCuteEye(0.04);
  leftEye.position.set(-0.11, -0.005, 0.232);
  headGroup.add(leftEye);

  const rightEye = createCuteEye(0.04);
  rightEye.position.set(0.11, -0.005, 0.232);
  headGroup.add(rightEye);

  [-1, 1].forEach((side) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), blushMat);
    blush.position.set(side * 0.17, -0.058, 0.19);
    blush.scale.set(1.12, 0.72, 0.35);
    blush.rotation.y = side * 0.42;
    headGroup.add(blush);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), noseMat);
  nose.position.set(0, -0.042, 0.255);
  nose.scale.set(1.18, 0.85, 0.8);
  headGroup.add(nose);

  const smile = createSmileMesh('#4e2719', 0.95);
  smile.position.set(0, -0.072, 0.25);
  headGroup.add(smile);

  // Cute festive holly-red ear ribbon on left ear base
  const earPivots = [];
  [-1, 1].forEach((side) => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.105, 0.20, -0.01);
    ep.rotation.set(0.08, -side * 0.08, -side * 0.18);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 16), furMat);
    ear.scale.set(0.86, 2.3, 0.56);
    ear.position.y = 0.175;
    ep.add(ear);

    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), innerEarMat);
    inner.scale.set(0.72, 2.1, 0.3);
    inner.position.set(0, 0.17, 0.028);
    ep.add(inner);

    headGroup.add(ep);
    earPivots.push(ep);
  });

  // Mini festive red beret-cap tilted jauntily between the ears
  const capMat = new THREE.MeshStandardMaterial({ color: '#d4424a', roughness: 0.84 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), capMat);
  cap.position.set(-0.04, 0.24, 0.01);
  cap.scale.set(1.18, 0.56, 1.05);
  cap.rotation.z = 0.22;
  headGroup.add(cap);
  const capPom = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), creamMat);
  capPom.position.set(-0.06, 0.305, 0.01);
  headGroup.add(capPom);

  tagInteractive(root, 'brown-bunny');

  const animState = { hopTimer: 0, blinkTimer: 3.1 };

  return {
    root,
    triggerJoy() {
      animState.hopTimer = 1.0;
    },
    update(t, dt, musicPulse = 0) {
      let hopY = 0;
      let spin = 0;
      if (animState.hopTimer > 0) {
        animState.hopTimer = Math.max(0, animState.hopTimer - dt * 1.25);
        const p = 1 - animState.hopTimer;
        hopY = Math.sin(p * Math.PI) * 0.28;
        spin = Math.sin(p * Math.PI * 2) * 0.38;
      }
      bodyGroup.position.y = hopY;
      bodyGroup.rotation.y = spin;
      bodyGroup.rotation.z = Math.sin(t * 1.85 + 1.2) * 0.055 * (1 + musicPulse * 0.6);

      headGroup.rotation.z = Math.sin(t * 1.4 + 2.0) * 0.07;
      earPivots[0].rotation.z = 0.18 + Math.sin(t * 2.4) * 0.07 + hopY * 0.8;
      earPivots[1].rotation.z = -0.18 - Math.sin(t * 2.4 + 0.5) * 0.07 - hopY * 0.8;

      leftArmPivot.rotation.z = 0.22 + Math.sin(t * 2.5) * 0.12 + hopY * 2.0;
      rightArmPivot.rotation.z = -0.22 - Math.sin(t * 2.5) * 0.12 - hopY * 2.0;

      animState.blinkTimer -= dt;
      if (animState.blinkTimer <= 0) animState.blinkTimer = 2.8 + Math.random() * 2.5;
      const bs = animState.blinkTimer < 0.12 ? 0.12 : 1.0;
      leftEye.scale.y = bs;
      rightEye.scale.y = bs;
    }
  };
}

/**
 * Hero 3: Cozy Honey Teddy Bear wearing knit Santa beanie, pine scarf & holding steaming hot cocoa!
 */
export function createTeddyBear() {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const furTex = createFeltTexture('#b87643', '#8b5126', 256);
  const furMat = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.92 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: '#f5dfc1', roughness: 0.9 });
  const blushMat = new THREE.MeshStandardMaterial({ color: '#f38782', roughness: 0.82, transparent: true, opacity: 0.65 });
  const noseMat = new THREE.MeshStandardMaterial({ color: '#3b1e10', roughness: 0.35 });
  const redKnitMat = new THREE.MeshStandardMaterial({ map: createFeltTexture('#cf3f46', '#9b242a', 128), roughness: 0.88 });
  const creamFluffMat = new THREE.MeshStandardMaterial({ color: '#fff8ee', roughness: 0.95 });

  // Cozy plump teddy body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 24), furMat);
  torso.position.set(0, 0.31, 0);
  torso.scale.set(1.06, 1.08, 0.98);
  bodyGroup.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 18), snoutMat);
  belly.position.set(0, 0.29, 0.165);
  belly.scale.set(0.95, 1.02, 0.65);
  bodyGroup.add(belly);

  // Round feet
  [-1, 1].forEach((side) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), furMat);
    foot.position.set(side * 0.18, 0.085, 0.18);
    foot.scale.set(0.92, 0.72, 1.22);
    bodyGroup.add(foot);

    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), snoutMat);
    pad.position.set(side * 0.18, 0.082, 0.295);
    pad.scale.set(0.92, 0.82, 0.32);
    bodyGroup.add(pad);
  });

  // Left arm holding a steaming cream ceramic mug of hot cocoa with marshmallows!
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.27, 0.43, 0.10);
  const leftArm = new THREE.Mesh(new THREE.SphereGeometry(0.102, 16, 14), furMat);
  leftArm.scale.set(0.82, 1.35, 0.85);
  leftArm.position.set(-0.02, -0.06, 0.08);
  leftArm.rotation.set(-0.55, 0, 0.26);
  leftArmPivot.add(leftArm);

  // Hot cocoa mug
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.04, -0.06, 0.21);
  const mugMat = new THREE.MeshStandardMaterial({ color: '#fff4e6', roughness: 0.25, metalness: 0.05 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.11, 18), mugMat);
  mugGroup.add(mug);

  // Red stripe accent on mug
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0735, 0.071, 0.024, 18),
    new THREE.MeshStandardMaterial({ color: '#d4484f', roughness: 0.35 })
  );
  stripe.position.y = 0.01;
  mugGroup.add(stripe);

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 8, 14, Math.PI * 1.2), mugMat);
  mugHandle.position.set(-0.068, 0, 0);
  mugHandle.rotation.z = Math.PI / 2;
  mugGroup.add(mugHandle);

  // Rich cocoa liquid + 3 tiny white marshmallows!
  const cocoa = new THREE.Mesh(
    new THREE.CircleGeometry(0.062, 16),
    new THREE.MeshStandardMaterial({ color: '#5c2e16', roughness: 0.25 })
  );
  cocoa.rotation.x = -Math.PI / 2;
  cocoa.position.y = 0.046;
  mugGroup.add(cocoa);

  [[-0.022, 0.014], [0.02, 0.018], [0.0, -0.02]].forEach(([mx, mz]) => {
    const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 10), creamFluffMat);
    mm.position.set(mx, 0.054, mz);
    mugGroup.add(mm);
  });

  // Animated rising hot cocoa steam wisps
  const steams = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.45, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), steamMat.clone());
    puff.position.set(0, 0.09 + i * 0.06, 0);
    mugGroup.add(puff);
    steams.push({ mesh: puff, phase: i * 2.1 });
  }

  leftArmPivot.add(mugGroup);
  bodyGroup.add(leftArmPivot);

  // Right arm (friendly wave)
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.27, 0.43, 0.06);
  const rightArm = new THREE.Mesh(new THREE.SphereGeometry(0.102, 16, 14), furMat);
  rightArm.scale.set(0.82, 1.35, 0.85);
  rightArm.position.set(0.04, -0.07, 0.04);
  rightArm.rotation.z = -0.32;
  rightArmPivot.add(rightArm);
  bodyGroup.add(rightArmPivot);

  // Pine-green knitted scarf
  const scarf = createKnittedScarf('#2e704f', '#1d4d35');
  scarf.scale.setScalar(1.12);
  scarf.position.set(0, 0.56, 0.01);
  bodyGroup.add(scarf);

  // Round warm teddy head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.80, 0.02);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.305, 30, 26), furMat);
  head.scale.set(1.07, 0.97, 0.98);
  headGroup.add(head);

  // Cute round teddy ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 16), furMat);
    ear.position.set(side * 0.23, 0.22, -0.01);
    ear.scale.set(1, 1, 0.65);
    headGroup.add(ear);

    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), snoutMat);
    inner.position.set(side * 0.23, 0.22, 0.036);
    inner.scale.set(1, 1, 0.35);
    headGroup.add(inner);
  });

  // Cream teddy muzzle
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), snoutMat);
  muzzle.position.set(0, -0.062, 0.252);
  muzzle.scale.set(1.22, 0.92, 0.82);
  headGroup.add(muzzle);

  // Glossy nose + gentle smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), noseMat);
  nose.position.set(0, -0.028, 0.335);
  nose.scale.set(1.25, 0.88, 0.82);
  headGroup.add(nose);

  const smile = createSmileMesh('#4a2414', 1.15);
  smile.position.set(0, -0.088, 0.33);
  headGroup.add(smile);

  // Expressive eyes + blush
  const leftEye = createCuteEye(0.042);
  leftEye.position.set(-0.125, 0.02, 0.272);
  headGroup.add(leftEye);

  const rightEye = createCuteEye(0.042);
  rightEye.position.set(0.125, 0.02, 0.272);
  headGroup.add(rightEye);

  [-1, 1].forEach((side) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), blushMat);
    blush.position.set(side * 0.205, -0.05, 0.225);
    blush.scale.set(1.12, 0.72, 0.35);
    blush.rotation.y = side * 0.45;
    headGroup.add(blush);
  });

  // Cozy Santa knit beanie tilted charmingly to the right!
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0.04, 0.22, -0.01);
  hatGroup.rotation.set(-0.08, 0, -0.22);

  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.058, 14, 26), creamFluffMat);
  brim.rotation.x = Math.PI / 2;
  hatGroup.add(brim);

  const hatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(0.04, 0.18, -0.02),
    new THREE.Vector3(0.16, 0.28, -0.05),
    new THREE.Vector3(0.28, 0.20, -0.04)
  ]);
  const hatCone = new THREE.Mesh(new THREE.TubeGeometry(hatCurve, 18, 0.13, 14, false), redKnitMat);
  // Taper tip by building a soft sculpted cone + bent tip instead of uniform tube
  hatCone.visible = false;

  const hatBody = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.34, 22), redKnitMat);
  hatBody.position.set(0.03, 0.16, 0);
  hatBody.rotation.z = -0.24;
  hatGroup.add(hatBody);

  const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 16), redKnitMat);
  hatTip.position.set(0.145, 0.255, 0);
  hatTip.rotation.z = -1.35;
  hatGroup.add(hatTip);

  const hatPom = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), creamFluffMat);
  hatPom.position.set(0.235, 0.225, 0);
  hatGroup.add(hatPom);

  headGroup.add(hatGroup);

  tagInteractive(root, 'teddy-bear');

  const animState = { cheerTimer: 0, blinkTimer: 2.2 };

  return {
    root,
    triggerJoy() {
      animState.cheerTimer = 1.0;
    },
    update(t, dt, musicPulse = 0) {
      let hopY = 0;
      let cheers = 0;
      if (animState.cheerTimer > 0) {
        animState.cheerTimer = Math.max(0, animState.cheerTimer - dt * 1.05);
        const p = 1 - animState.cheerTimer;
        hopY = Math.sin(p * Math.PI) * 0.16;
        cheers = Math.sin(p * Math.PI);
      }

      bodyGroup.position.y = hopY;
      bodyGroup.rotation.z = Math.sin(t * 1.35 + 0.8) * 0.055 * (1 + musicPulse * 0.7);
      headGroup.rotation.z = Math.sin(t * 1.05) * 0.06;
      headGroup.rotation.y = Math.sin(t * 0.65 + 1.0) * 0.12;

      // Lift hot cocoa mug affectionately when tapped!
      leftArmPivot.rotation.x = -cheers * 0.42 + Math.sin(t * 1.5) * 0.04;
      rightArmPivot.rotation.z = -0.15 - cheers * 0.75 + Math.sin(t * 2.1) * 0.08;

      // Rising cocoa steam wisps
      steams.forEach((s) => {
        const u = (t * 0.55 + s.phase) % 1;
        s.mesh.position.y = 0.075 + u * 0.22;
        s.mesh.position.x = Math.sin(t * 2.4 + s.phase) * 0.022;
        const sc = 0.55 + u * 1.25;
        s.mesh.scale.setScalar(sc);
        s.mesh.material.opacity = Math.sin(u * Math.PI) * 0.48;
      });

      animState.blinkTimer -= dt;
      if (animState.blinkTimer <= 0) animState.blinkTimer = 3.0 + Math.random() * 2.6;
      const bs = animState.blinkTimer < 0.13 ? 0.12 : 1.0;
      leftEye.scale.y = bs;
      rightEye.scale.y = bs;
    }
  };
}
