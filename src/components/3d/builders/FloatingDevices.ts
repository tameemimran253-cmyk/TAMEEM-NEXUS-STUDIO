import * as THREE from 'three';
import { createRoundedRectShape } from '../studioPrimitives';

/**
 * Builds a multi-part precision machined 3D laptop with aluminum unibody deck,
 * recessed keyboard grid, glass trackpad, bronze hinge, and live screen lid.
 */
export function buildFloatingLaptop(
  screenTexture: THREE.Texture,
  isSoftwareGl: boolean
): THREE.Group {
  const laptop = new THREE.Group();
  laptop.name = 'FloatingLaptop';

  const baseW = 2.68;
  const baseD = 1.82;
  const baseH = 0.085;

  const aluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0x312e2a,
    metalness: 0.9,
    roughness: 0.24,
    clearcoat: 0.35,
    anisotropy: 0.7,
    envMapIntensity: 1.3,
  });

  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.94,
    roughness: 0.22,
    anisotropy: 0.75,
  });

  const matteKeyMat = new THREE.MeshStandardMaterial({
    color: 0x141414,
    roughness: 0.68,
    metalness: 0.12,
  });

  // 1. Chamfered unibody base deck
  const baseShape = createRoundedRectShape(baseW, baseD, 0.12);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: baseH,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 14,
  });
  baseGeo.center();
  baseGeo.rotateX(Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
  baseMesh.castShadow = !isSoftwareGl;
  baseMesh.receiveShadow = !isSoftwareGl;
  laptop.add(baseMesh);

  // 2. Recessed keyboard well + instanced keycaps (5 rows x 13 cols = 65 keys)
  const wellMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.014, 0.88),
    new THREE.MeshStandardMaterial({ color: 0x0d0d0c, roughness: 0.75, metalness: 0.1 })
  );
  wellMesh.position.set(0, baseH / 2 + 0.012, -0.22);
  laptop.add(wellMesh);

  const keyCols = 13;
  const keyRows = 5;
  const keyGeo = new THREE.BoxGeometry(0.145, 0.018, 0.135);
  const keyInstanced = new THREE.InstancedMesh(keyGeo, matteKeyMat, keyCols * keyRows);
  const dummy = new THREE.Object3D();
  let kIdx = 0;
  for (let r = 0; r < keyRows; r++) {
    for (let c = 0; c < keyCols; c++) {
      dummy.position.set(-1.02 + c * 0.17, baseH / 2 + 0.025, -0.56 + r * 0.168);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      keyInstanced.setMatrixAt(kIdx++, dummy.matrix);
    }
  }
  keyInstanced.instanceMatrix.needsUpdate = true;
  keyInstanced.computeBoundingSphere();
  laptop.add(keyInstanced);

  // 3. Glass trackpad
  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.01, 0.52),
    new THREE.MeshPhysicalMaterial({
      color: 0x262421,
      roughness: 0.12,
      metalness: 0.3,
      clearcoat: 0.8,
    })
  );
  trackpad.position.set(0, baseH / 2 + 0.016, 0.56);
  laptop.add(trackpad);

  // 4. Machined bronze precision hinge bar
  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 2.05, 16),
    bronzeMat
  );
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, baseH / 2 + 0.03, -baseD / 2 + 0.05);
  laptop.add(hinge);

  // 5. Pivoted Display Lid Assembly
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, baseH / 2 + 0.03, -baseD / 2 + 0.05);
  lidPivot.rotation.x = -0.26; // Open ~105 degrees

  const lidH = 1.72;
  const lidShape = createRoundedRectShape(baseW, lidH, 0.11);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 14,
  });
  lidGeo.center();
  const lidShell = new THREE.Mesh(lidGeo, aluminumMat);
  lidShell.position.set(0, lidH / 2 + 0.02, 0);
  lidShell.castShadow = !isSoftwareGl;
  lidPivot.add(lidShell);

  // Obsidian bezel + emissive screen
  const bezel = new THREE.Mesh(
    new THREE.PlaneGeometry(baseW - 0.08, lidH - 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.16, metalness: 0.1 })
  );
  bezel.position.set(0, lidH / 2 + 0.02, 0.036);
  lidPivot.add(bezel);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(baseW - 0.2, lidH - 0.22),
    new THREE.MeshStandardMaterial({
      map: screenTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: screenTexture,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.04,
    })
  );
  screen.position.set(0, lidH / 2 + 0.02, 0.04);
  lidPivot.add(screen);

  // Rear subtle bronze monogram bar on lid back
  const lidBadge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.032, 0.012), bronzeMat);
  lidBadge.position.set(0, lidH / 2 + 0.02, -0.036);
  lidPivot.add(lidBadge);

  laptop.add(lidPivot);
  return laptop;
}

/**
 * Builds a studio desktop monitor with machined bronze neck, slim obsidian frame, and live display.
 */
export function buildDesktopMonitor(
  screenTexture: THREE.Texture,
  isSoftwareGl: boolean
): THREE.Group {
  const monitor = new THREE.Group();
  monitor.name = 'DesktopMonitor';

  const charcoalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b1a18,
    metalness: 0.85,
    roughness: 0.26,
    clearcoat: 0.4,
  });
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.92,
    roughness: 0.24,
    anisotropy: 0.75,
  });

  const panelW = 3.25;
  const panelH = 2.02;
  const panelShape = createRoundedRectShape(panelW, panelH, 0.1);
  const panelGeo = new THREE.ExtrudeGeometry(panelShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  panelGeo.center();

  const housing = new THREE.Mesh(panelGeo, charcoalMat);
  housing.position.set(0, 0.36, 0);
  housing.castShadow = !isSoftwareGl;
  monitor.add(housing);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(panelW - 0.16, panelH - 0.16),
    new THREE.MeshStandardMaterial({
      map: screenTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: screenTexture,
      emissiveIntensity: 0.34,
      roughness: 0.2,
      metalness: 0.04,
    })
  );
  screen.position.set(0, 0.36, 0.062);
  monitor.add(screen);

  // Sculptural stand column + weighted architectural plinth
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.09), bronzeMat);
  neck.position.set(0, -0.78, -0.1);
  neck.rotation.x = 0.14;
  monitor.add(neck);

  const footShape = createRoundedRectShape(1.45, 0.74, 0.08);
  const footGeo = new THREE.ExtrudeGeometry(footShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  footGeo.center();
  footGeo.rotateX(Math.PI / 2);
  const foot = new THREE.Mesh(footGeo, charcoalMat);
  foot.position.set(0, -1.22, -0.02);
  monitor.add(foot);

  return monitor;
}

/**
 * Builds a translucent glass spatial UI panel framed with brushed bronze brackets.
 */
export function buildGlassInterfacePanel(
  hudTexture: THREE.Texture,
  width: number,
  height: number,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5f1e9,
    transparent: true,
    opacity: isSoftwareGl ? 0.22 : 0.28,
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });

  const slab = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.032), glassMat);
  slab.renderOrder = 4;
  group.add(slab);

  const hudPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.08, height - 0.08),
    new THREE.MeshBasicMaterial({
      map: hudTexture,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    })
  );
  hudPlane.position.z = 0.02;
  hudPlane.renderOrder = 5;
  group.add(hudPlane);

  const bracketMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.92,
    roughness: 0.24,
  });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.45, 0.022, 0.048), bracketMat);
  topBar.position.set(0, height / 2 + 0.008, 0);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.28, 0.018, 0.044), bracketMat);
  botBar.position.set(0, -(height / 2 + 0.008), 0);
  group.add(topBar, botBar);

  return group;
}

export interface DataParticlesHandle {
  mesh: THREE.InstancedMesh;
  seeds: { x: number; y: number; z: number; speed: number; radius: number; phase: number; scale: number }[];
  update: (elapsed: number, motionScale: number) => void;
}

/**
 * Builds instanced floating 3D data particles traveling gracefully through the scene.
 */
export function buildFloatingDataParticles(
  count: number,
  spreadX: number,
  spreadY: number,
  spreadZ: number
): DataParticlesHandle {
  const geo = new THREE.OctahedronGeometry(0.032, 0);
  const mat = new THREE.MeshStandardMaterial({
    roughness: 0.25,
    metalness: 0.78,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color(0xb69a78),
    new THREE.Color(0xf15a35),
    new THREE.Color(0x2a2724),
    new THREE.Color(0xeae3d8),
  ];

  const seeds: DataParticlesHandle['seeds'] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic golden-angle spatial scatter
    const phi = i * 2.3999632;
    const norm = (i + 0.5) / count;
    const x = Math.cos(phi) * spreadX * (0.45 + 0.55 * Math.sqrt(norm));
    const y = (norm * 2 - 1) * spreadY;
    const z = Math.sin(phi) * spreadZ * (0.4 + 0.6 * ((i % 7) / 6));
    const scale = 0.65 + (i % 5) * 0.22;

    seeds.push({
      x,
      y,
      z,
      speed: 0.28 + (i % 6) * 0.07,
      radius: 0.14 + (i % 4) * 0.06,
      phase: i * 0.73,
      scale,
    });

    dummy.position.set(x, y, z);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, palette[i % palette.length]);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();

  const update = (elapsed: number, motionScale: number) => {
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const t = elapsed * s.speed * motionScale + s.phase;
      dummy.position.set(
        s.x + Math.cos(t) * s.radius,
        s.y + Math.sin(t * 1.15) * s.radius,
        s.z + Math.sin(t * 0.8) * s.radius * 0.6
      );
      dummy.rotation.set(t * 0.7, t * 0.9, 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return { mesh, seeds, update };
}
