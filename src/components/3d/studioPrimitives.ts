import * as THREE from 'three';

/**
 * Helper to create a rounded rectangle THREE.Shape centered at (0,0).
 */
export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Composite 10-part precision 3D smartphone (THREE.Group) with glass-and-metal industrial finish.
 */
export function buildHeroSmartphone(
  screenTexture: THREE.Texture,
  isSoftwareGl: boolean
): THREE.Group {
  const phoneGroup = new THREE.Group();
  phoneGroup.name = 'HeroSmartphone';

  const width = 1.62;
  const height = 3.36;
  const depth = 0.14;
  const cornerRadius = 0.24;

  // 1. Machined Titanium-Bronze Outer Chassis (Extruded with chamfered bevels)
  const chassisShape = createRoundedRectShape(width, height, cornerRadius);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 20,
  });
  chassisGeo.center();

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b352f,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
    anisotropy: 0.7,
    envMapIntensity: 1.3,
  });

  const chassisMesh = new THREE.Mesh(chassisGeo, titaniumMat);
  chassisMesh.castShadow = !isSoftwareGl;
  chassisMesh.receiveShadow = !isSoftwareGl;
  phoneGroup.add(chassisMesh);

  // 2. Brushed Bronze Perimeter Accent Band
  const bandShape = createRoundedRectShape(width + 0.014, height + 0.014, cornerRadius + 0.008);
  const bandGeo = new THREE.ExtrudeGeometry(bandShape, {
    depth: depth * 0.55,
    bevelEnabled: false,
    curveSegments: 20,
  });
  bandGeo.center();
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.94,
    roughness: 0.24,
    anisotropy: 0.8,
    envMapIntensity: 1.4,
  });
  const bandMesh = new THREE.Mesh(bandGeo, bronzeMat);
  phoneGroup.add(bandMesh);

  // 3. Front Recessed Obsidian Glass Bezel
  const bezelShape = createRoundedRectShape(width - 0.04, height - 0.04, cornerRadius - 0.02);
  const bezelGeo = new THREE.ShapeGeometry(bezelShape, 20);
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0b0b,
    metalness: 0.1,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = depth / 2 + 0.026;
  phoneGroup.add(bezelMesh);

  // 4. High-DPI OLED Display Plane
  const screenW = width - 0.14;
  const screenH = height - 0.16;
  const screenGeo = new THREE.PlaneGeometry(screenW, screenH);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.05,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = depth / 2 + 0.029;
  phoneGroup.add(screenMesh);

  // 5. Dynamic Island Sensor Pill
  const islandShape = createRoundedRectShape(0.42, 0.11, 0.055);
  const islandGeo = new THREE.ShapeGeometry(islandShape, 12);
  const islandMat = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.15,
    metalness: 0.2,
  });
  const islandMesh = new THREE.Mesh(islandGeo, islandMat);
  islandMesh.position.set(0, height / 2 - 0.22, depth / 2 + 0.032);
  phoneGroup.add(islandMesh);

  // 6. Protective Front Crystal Cover Sheen Layer
  const glassGeo = new THREE.ShapeGeometry(bezelShape, 16);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: isSoftwareGl ? 0.08 : 0.11,
    roughness: 0.04,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    depthWrite: false,
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.z = depth / 2 + 0.035;
  glassMesh.renderOrder = 6;
  phoneGroup.add(glassMesh);

  // 7. Matte Ceramic Rear Plate
  const rearMat = new THREE.MeshStandardMaterial({
    color: 0x1c1b19,
    roughness: 0.56,
    metalness: 0.15,
  });
  const rearMesh = new THREE.Mesh(bezelGeo, rearMat);
  rearMesh.rotation.y = Math.PI;
  rearMesh.position.z = -(depth / 2 + 0.026);
  phoneGroup.add(rearMesh);

  // 8. Rear Camera Plateau + Triple Precision Optical Lenses
  const plateauShape = createRoundedRectShape(0.68, 0.72, 0.16);
  const plateauGeo = new THREE.ExtrudeGeometry(plateauShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  plateauGeo.center();
  const plateauMesh = new THREE.Mesh(plateauGeo, titaniumMat);
  plateauMesh.position.set(-0.34, 1.06, -(depth / 2 + 0.045));
  phoneGroup.add(plateauMesh);

  const lensRingGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 24);
  lensRingGeo.rotateX(Math.PI / 2);
  const lensGlassGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.056, 20);
  lensGlassGeo.rotateX(Math.PI / 2);
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a0d12,
    metalness: 0.2,
    roughness: 0.04,
    clearcoat: 1.0,
  });

  const lensCoords: [number, number][] = [
    [-0.49, 1.21],
    [-0.49, 0.91],
    [-0.19, 1.06],
  ];
  lensCoords.forEach(([lx, ly]) => {
    const ring = new THREE.Mesh(lensRingGeo, bronzeMat);
    ring.position.set(lx, ly, -(depth / 2 + 0.075));
    phoneGroup.add(ring);

    const glass = new THREE.Mesh(lensGlassGeo, lensGlassMat);
    glass.position.set(lx, ly, -(depth / 2 + 0.078));
    phoneGroup.add(glass);
  });

  // 9. Side Hardware Buttons (Power + Volume + Signature Accent Orange Action Key)
  const powerBtnGeo = new THREE.BoxGeometry(0.03, 0.42, 0.055);
  const powerBtn = new THREE.Mesh(powerBtnGeo, bronzeMat);
  powerBtn.position.set(width / 2 + 0.032, 0.34, 0);
  phoneGroup.add(powerBtn);

  const volBtnGeo = new THREE.BoxGeometry(0.03, 0.28, 0.055);
  const volUp = new THREE.Mesh(volBtnGeo, bronzeMat);
  volUp.position.set(-(width / 2 + 0.032), 0.52, 0);
  phoneGroup.add(volUp);

  const volDown = new THREE.Mesh(volBtnGeo, bronzeMat);
  volDown.position.set(-(width / 2 + 0.032), 0.16, 0);
  phoneGroup.add(volDown);

  const actionBtnGeo = new THREE.BoxGeometry(0.034, 0.16, 0.06);
  const actionBtnMat = new THREE.MeshPhysicalMaterial({
    color: 0xf15a35,
    metalness: 0.65,
    roughness: 0.26,
    clearcoat: 0.5,
  });
  const actionBtn = new THREE.Mesh(actionBtnGeo, actionBtnMat);
  actionBtn.position.set(-(width / 2 + 0.032), 0.86, 0);
  phoneGroup.add(actionBtn);

  return phoneGroup;
}

export interface FloatingCardHandle {
  id: string;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  accentBarMat: THREE.MeshStandardMaterial;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  floatSpeed: number;
  floatAmp: number;
  floatPhase: number;
  depthFactor: number;
}

/**
 * Builds a multi-part physical 3D interface display card with metallic frame, crisp UI screen, and hoverable accent strip.
 */
export function buildFloatingInterfaceCard(
  id: string,
  texture: THREE.Texture,
  width: number,
  height: number,
  basePos: [number, number, number],
  baseRot: [number, number, number],
  theme: 'ivory' | 'charcoal' | 'cream' | 'obsidian',
  floatSeed: number,
  isSoftwareGl: boolean
): FloatingCardHandle {
  const group = new THREE.Group();
  group.name = `FloatingCard_${id}`;
  group.position.set(...basePos);
  group.rotation.set(...baseRot);

  const thickness = 0.045;
  const radius = 0.09;

  // 1. Chamfered Frame
  const frameShape = createRoundedRectShape(width, height, radius);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 14,
  });
  frameGeo.center();

  const isDarkFrame = theme === 'charcoal' || theme === 'obsidian';
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: isDarkFrame ? 0x242220 : 0xd8cfc2,
    metalness: isDarkFrame ? 0.82 : 0.35,
    roughness: isDarkFrame ? 0.28 : 0.42,
    clearcoat: 0.35,
    envMapIntensity: 1.15,
  });

  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.castShadow = !isSoftwareGl;
  frameMesh.receiveShadow = !isSoftwareGl;
  group.add(frameMesh);

  // 2. Front Crisp UI Surface
  const faceGeo = new THREE.PlaneGeometry(width - 0.06, height - 0.06);
  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.24,
    metalness: 0.04,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: texture,
    emissiveIntensity: isDarkFrame ? 0.22 : 0.08,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.z = thickness / 2 + 0.014;
  group.add(faceMesh);

  // 3. Rear Brushed Backing Plate
  const backMat = new THREE.MeshStandardMaterial({
    color: isDarkFrame ? 0x141414 : 0xeae3d8,
    roughness: 0.62,
    metalness: 0.18,
  });
  const backMesh = new THREE.Mesh(faceGeo, backMat);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -(thickness / 2 + 0.014);
  group.add(backMesh);

  // 4. Interactive Top Metallic Accent Strip (illuminates accent orange on hover/selection)
  const accentGeo = new THREE.BoxGeometry(width * 0.34, 0.022, thickness + 0.032);
  const accentBarMat = new THREE.MeshStandardMaterial({
    color: 0xb69a78,
    emissive: new THREE.Color(0xf15a35),
    emissiveIntensity: 0.0,
    metalness: 0.85,
    roughness: 0.22,
  });
  const accentMesh = new THREE.Mesh(accentGeo, accentBarMat);
  accentMesh.position.set(0, height / 2 + 0.012, 0);
  group.add(accentMesh);

  // 5. Simplified Invisible Raycast Proxy on Layer 1
  const hitGeo = new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.14);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.layers.set(1);
  hitMesh.userData.cardId = id;
  group.add(hitMesh);

  return {
    id,
    group,
    hitMesh,
    accentBarMat,
    basePos: new THREE.Vector3(...basePos),
    baseRot: new THREE.Euler(...baseRot),
    floatSpeed: 0.55 + (floatSeed % 4) * 0.14,
    floatAmp: 0.08 + (floatSeed % 3) * 0.025,
    floatPhase: floatSeed * 1.15,
    depthFactor: 0.35 + Math.abs(basePos[2]) * 0.18,
  };
}

/**
 * Abstract geometric technology sculptures orbiting at varied spatial depths.
 */
export function buildGeometricAccents(isSoftwareGl: boolean): {
  group: THREE.Group;
  orbiters: { mesh: THREE.Object3D; basePos: THREE.Vector3; speed: number; phase: number }[];
} {
  const group = new THREE.Group();
  const orbiters: { mesh: THREE.Object3D; basePos: THREE.Vector3; speed: number; phase: number }[] = [];

  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.92,
    roughness: 0.2,
    anisotropy: 0.75,
    clearcoat: 0.4,
  });

  const charcoalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d1b19,
    metalness: 0.65,
    roughness: 0.34,
    clearcoat: 0.5,
  });

  const accentOrangeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf15a35,
    metalness: 0.45,
    roughness: 0.25,
    clearcoat: 0.7,
  });

  // 1. Machined Bronze Torus Ring (Background left-top)
  const ringGroup = new THREE.Group();
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 24, 64), bronzeMat);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.014, 16, 48), charcoalMat);
  torus.castShadow = !isSoftwareGl;
  ringGroup.add(torus, innerRing);
  ringGroup.position.set(-3.35, 1.9, -2.1);
  group.add(ringGroup);
  orbiters.push({ mesh: ringGroup, basePos: ringGroup.position.clone(), speed: 0.45, phase: 0.4 });

  // 2. Faceted Architectural Prism (Background right-top)
  const prismGroup = new THREE.Group();
  const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), charcoalMat);
  const wire = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.44, 0),
    new THREE.MeshBasicMaterial({ color: 0xb69a78, wireframe: true, transparent: true, opacity: 0.45 })
  );
  oct.castShadow = !isSoftwareGl;
  prismGroup.add(oct, wire);
  prismGroup.position.set(3.45, 1.75, -1.9);
  group.add(prismGroup);
  orbiters.push({ mesh: prismGroup, basePos: prismGroup.position.clone(), speed: 0.52, phase: 1.9 });

  // 3. Vermilion Precision Capsule Accent (Lower left foreground depth)
  const pillGroup = new THREE.Group();
  const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 12, 24), accentOrangeMat);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 12, 32), bronzeMat);
  collar.rotation.x = Math.PI / 2;
  pillGroup.add(pill, collar);
  pillGroup.position.set(-2.95, -1.85, 0.6);
  pillGroup.rotation.z = 0.55;
  group.add(pillGroup);
  orbiters.push({ mesh: pillGroup, basePos: pillGroup.position.clone(), speed: 0.65, phase: 3.1 });

  // 4. Instanced Micro Architectural Spheres for gentle depth-field spatial cues
  const count = 24;
  const microGeo = new THREE.SphereGeometry(0.032, 12, 12);
  const microMat = new THREE.MeshStandardMaterial({
    roughness: 0.3,
    metalness: 0.75,
  });
  const instanced = new THREE.InstancedMesh(microGeo, microMat, count);
  const dummy = new THREE.Object3D();
  const palette = [new THREE.Color(0xb69a78), new THREE.Color(0x171717), new THREE.Color(0xf15a35)];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const rad = 2.6 + (i % 5) * 0.72;
    const x = Math.cos(angle) * rad * 1.25;
    const y = Math.sin(angle) * rad * 0.65 + ((i % 3) - 1) * 0.4;
    const z = -2.8 + (i % 6) * 0.65;
    const s = 0.75 + (i % 4) * 0.28;
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
    instanced.setColorAt(i, palette[i % palette.length]);
  }
  instanced.instanceMatrix.needsUpdate = true;
  if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  instanced.computeBoundingSphere();
  group.add(instanced);

  return { group, orbiters };
}
