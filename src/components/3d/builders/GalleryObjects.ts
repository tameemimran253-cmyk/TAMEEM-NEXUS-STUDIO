import * as THREE from 'three';
import { buildHeroSmartphone } from '../studioPrimitives';
import { buildFloatingLaptop, buildGlassInterfacePanel } from './FloatingDevices';

export type GalleryObjectKey =
  | 'chrome-sphere'
  | 'glass-cube'
  | 'metallic-sculpture'
  | 'floating-smartphone'
  | 'futuristic-laptop'
  | 'cpu-processor'
  | 'geometric-rings'
  | 'glass-panels';

export interface GalleryObjectSpec {
  id: GalleryObjectKey;
  letter: string;
  title: string;
  materialNote: string;
  description: string;
}

export const GALLERY_OBJECTS_SPEC: GalleryObjectSpec[] = [
  {
    id: 'chrome-sphere',
    letter: 'A',
    title: 'Chrome Reflection Sphere',
    materialNote: 'Mirror-Polished Chrome · Brushed Bronze Meridian',
    description:
      'Demonstrates physically accurate RoomEnvironment reflections, crisp specular rolloff, and balanced metallic studio lighting.',
  },
  {
    id: 'glass-cube',
    letter: 'B',
    title: 'Transparent Optical Glass Cube',
    materialNote: 'Refractive Clearcoat Glass · Chamfered Frame',
    description:
      'Translucent architectural prism showcasing layered transparency, internal suspended bronze geometry, and light refraction.',
  },
  {
    id: 'metallic-sculpture',
    letter: 'C',
    title: 'Metallic Abstract Sculpture',
    materialNote: 'Anisotropic Brushed Bronze · Obsidian Core',
    description:
      'Continuous sculpted torus-knot geometry demonstrating smooth surface shading, metallic anisotropy, and calm rotational poise.',
  },
  {
    id: 'floating-smartphone',
    letter: 'D',
    title: 'Floating Studio Smartphone',
    materialNote: 'Machined Titanium-Bronze · High-DPI OLED',
    description:
      'Our flagship 10-part mobile device artifact featuring chamfered chassis bevels, optical rear lenses, and a live studio display.',
  },
  {
    id: 'futuristic-laptop',
    letter: 'E',
    title: 'Futuristic Engineering Laptop',
    materialNote: 'Anodized Unibody · Instanced Keyboard Deck',
    description:
      'Composite workstation build with hinged lid, precision trackpad, 65-key instanced deck, and live code-plus-preview interface.',
  },
  {
    id: 'cpu-processor',
    letter: 'F',
    title: 'Detailed Processor & Circuits',
    materialNote: 'Etched Aluminum IHS · Animated Signal Traces',
    description:
      'Macro hardware showcase combining a laser-etched heatspreader, gold/bronze contact pin matrix, and glowing circuit pathways.',
  },
  {
    id: 'geometric-rings',
    letter: 'G',
    title: 'Interactive Geometric Rings',
    materialNote: 'Multi-Axis Gimbal · Vermilion Accent Core',
    description:
      'Three counter-rotating machined orbital rings engineered with contrasting bronze, charcoal, and vermilion metallic finishes.',
  },
  {
    id: 'glass-panels',
    letter: 'H',
    title: 'Floating Glass Interface Panels',
    materialNote: 'Layered Translucent Glass · Spatial Depth',
    description:
      'Staggered transparent UI panes suspended in depth, illustrating modular spatial interfaces for dashboards and AI surfaces.',
  },
];

export interface GalleryObjectEntry {
  key: GalleryObjectKey;
  group: THREE.Group;
  animate: (elapsed: number, delta: number, motionScale: number) => void;
}

/**
 * Builds all 8 independent real-time 3D exhibition objects (A–H) for the Premium 3D Object Gallery.
 */
export function buildAllGalleryObjects(
  textures: {
    phoneTex: THREE.Texture;
    laptopTex: THREE.Texture;
    cpuTex: THREE.Texture;
    hudTex1: THREE.Texture;
    hudTex2: THREE.Texture;
    hudTex3: THREE.Texture;
  },
  isSoftwareGl: boolean
): Record<GalleryObjectKey, GalleryObjectEntry> {
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.94,
    roughness: 0.2,
    anisotropy: 0.8,
  });

  const charcoalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b1a18,
    metalness: 0.84,
    roughness: 0.28,
    clearcoat: 0.45,
  });

  const accentOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf15a35,
    emissive: new THREE.Color(0xf15a35),
    emissiveIntensity: 0.55,
    metalness: 0.45,
    roughness: 0.24,
  });

  // ---------------------------------------------------------------------------
  // A. Floating Chrome Sphere with realistic reflections
  // ---------------------------------------------------------------------------
  const chromeGroup = new THREE.Group();
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2eee8,
    metalness: 1.0,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.75,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.18, 48, 48), chromeMat);
  sphere.castShadow = !isSoftwareGl;
  const chromeRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.032, 18, 84), bronzeMat);
  chromeRing.rotation.x = Math.PI / 2.5;
  const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 20), accentOrangeMat);
  satellite.position.set(1.52, 0, 0);
  chromeRing.add(satellite);
  chromeGroup.add(sphere, chromeRing);

  // ---------------------------------------------------------------------------
  // B. Transparent Glass Cube with light passing through it
  // ---------------------------------------------------------------------------
  const glassGroup = new THREE.Group();
  const glassCubeMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf7f2,
    metalness: 0.05,
    roughness: 0.06,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.52,
    reflectivity: 0.9,
    depthWrite: false,
  });
  const cubeOuter = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.95, 1.95), glassCubeMat);
  cubeOuter.renderOrder = 4;
  const cubeEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.98, 1.98, 1.98)),
    new THREE.LineBasicMaterial({ color: 0xb69a78, transparent: true, opacity: 0.78 })
  );
  const innerOct = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), bronzeMat);
  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), accentOrangeMat);
  glassGroup.add(cubeOuter, cubeEdges, innerOct, innerCore);

  // ---------------------------------------------------------------------------
  // C. Metallic Abstract Sculpture with smooth rotation
  // ---------------------------------------------------------------------------
  const sculptGroup = new THREE.Group();
  const knotMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2a888,
    metalness: 0.94,
    roughness: 0.18,
    clearcoat: 0.55,
    anisotropy: 0.85,
    envMapIntensity: 1.5,
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.88, 0.25, 128, 28, 2, 3), knotMat);
  knot.castShadow = !isSoftwareGl;
  const sculptHalo = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.016, 12, 80), charcoalMat);
  sculptHalo.rotation.x = Math.PI / 3;
  sculptGroup.add(knot, sculptHalo);

  // ---------------------------------------------------------------------------
  // D. Floating Smartphone with live interface
  // ---------------------------------------------------------------------------
  const phoneGroup = new THREE.Group();
  const phone = buildHeroSmartphone(textures.phoneTex, isSoftwareGl);
  phone.scale.setScalar(0.88);
  phoneGroup.add(phone);

  // ---------------------------------------------------------------------------
  // E. Futuristic Laptop with animated/live display
  // ---------------------------------------------------------------------------
  const laptopGroup = new THREE.Group();
  const laptop = buildFloatingLaptop(textures.laptopTex, isSoftwareGl);
  laptop.scale.setScalar(0.92);
  laptop.position.set(0, -0.45, 0.1);
  laptop.rotation.set(0.18, -0.35, 0);
  laptopGroup.add(laptop);

  // ---------------------------------------------------------------------------
  // F. Detailed CPU Processor with animated circuit pathways
  // ---------------------------------------------------------------------------
  const cpuGroup = new THREE.Group();
  const substrate = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.14, 2.15),
    new THREE.MeshStandardMaterial({ color: 0x1e221e, roughness: 0.55, metalness: 0.22 })
  );
  const ihsTopMat = new THREE.MeshPhysicalMaterial({
    map: textures.cpuTex,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.3,
  });
  const ihs = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.16, 1.68), [
    bronzeMat,
    bronzeMat,
    ihsTopMat,
    bronzeMat,
    bronzeMat,
    bronzeMat,
  ]);
  ihs.position.y = 0.15;
  cpuGroup.add(substrate, ihs);

  // Instanced underside gold contact pads (8x8 grid)
  const padGeo = new THREE.BoxGeometry(0.12, 0.04, 0.12);
  const pads = new THREE.InstancedMesh(padGeo, bronzeMat, 64);
  const dummy = new THREE.Object3D();
  let pIdx = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      dummy.position.set(-0.84 + c * 0.24, -0.09, -0.84 + r * 0.24);
      dummy.updateMatrix();
      pads.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  pads.instanceMatrix.needsUpdate = true;
  pads.computeBoundingSphere();
  cpuGroup.add(pads);

  // 4 Extending Glowing Circuit Arms with animated traveling orbs
  const cpuCurves: THREE.CatmullRomCurve3[] = [];
  const cpuPulses: THREE.Mesh[] = [];
  const cpuPulseGeo = new THREE.SphereGeometry(0.055, 12, 12);
  const dirs: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  dirs.forEach(([dx, dz]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dx * 1.05, 0, dz * 1.05),
      new THREE.Vector3(dx * 1.55, 0, dz * 1.55),
      new THREE.Vector3(dx * 1.85, -0.25, dz * 1.85),
    ]);
    cpuCurves.push(curve);
    const trace = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.022, 8, false), bronzeMat);
    cpuGroup.add(trace);
    const orb = new THREE.Mesh(cpuPulseGeo, accentOrangeMat);
    cpuGroup.add(orb);
    cpuPulses.push(orb);
  });
  cpuGroup.rotation.set(0.68, 0.42, 0);

  // ---------------------------------------------------------------------------
  // G. Interactive Geometric Ring Structure
  // ---------------------------------------------------------------------------
  const ringsGroup = new THREE.Group();
  const rOuter = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.055, 20, 84), bronzeMat);
  const rMid = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.048, 18, 72), charcoalMat);
  const rInner = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.036, 16, 64), bronzeMat);
  const rCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), accentOrangeMat);
  ringsGroup.add(rOuter, rMid, rInner, rCore);

  // ---------------------------------------------------------------------------
  // H. Floating Holographic / Glass Interface Panels
  // ---------------------------------------------------------------------------
  const panelsGroup = new THREE.Group();
  const pMain = buildGlassInterfacePanel(textures.hudTex1, 2.25, 1.48, isSoftwareGl);
  pMain.position.set(0, 0.06, 0.25);

  const pLeft = buildGlassInterfacePanel(textures.hudTex2, 1.65, 1.08, isSoftwareGl);
  pLeft.position.set(-1.35, -0.42, -0.35);
  pLeft.rotation.y = 0.34;

  const pRight = buildGlassInterfacePanel(textures.hudTex3, 1.65, 1.08, isSoftwareGl);
  pRight.position.set(1.38, 0.45, -0.28);
  pRight.rotation.y = -0.34;

  panelsGroup.add(pMain, pLeft, pRight);

  const _pt = new THREE.Vector3();

  return {
    'chrome-sphere': {
      key: 'chrome-sphere',
      group: chromeGroup,
      animate: (elapsed, _delta, m) => {
        chromeRing.rotation.z = elapsed * 0.58 * m;
        chromeRing.rotation.y = Math.sin(elapsed * 0.4) * 0.25 * m;
      },
    },
    'glass-cube': {
      key: 'glass-cube',
      group: glassGroup,
      animate: (elapsed, delta, m) => {
        cubeOuter.rotation.y += delta * 0.34 * m;
        cubeOuter.rotation.x += delta * 0.18 * m;
        cubeEdges.rotation.copy(cubeOuter.rotation);
        innerOct.rotation.y -= delta * 0.65 * m;
        innerOct.rotation.x += delta * 0.42 * m;
        innerCore.rotation.z = elapsed * 0.9 * m;
      },
    },
    'metallic-sculpture': {
      key: 'metallic-sculpture',
      group: sculptGroup,
      animate: (_elapsed, delta, m) => {
        knot.rotation.y += delta * 0.36 * m;
        knot.rotation.x += delta * 0.16 * m;
        sculptHalo.rotation.z -= delta * 0.28 * m;
      },
    },
    'floating-smartphone': {
      key: 'floating-smartphone',
      group: phoneGroup,
      animate: (elapsed, _delta, m) => {
        phone.rotation.y = Math.sin(elapsed * 0.55) * 0.45 * m;
        phone.rotation.x = Math.cos(elapsed * 0.42) * 0.08 * m;
      },
    },
    'futuristic-laptop': {
      key: 'futuristic-laptop',
      group: laptopGroup,
      animate: (elapsed, _delta, m) => {
        laptop.rotation.y = -0.35 + Math.sin(elapsed * 0.48) * 0.28 * m;
      },
    },
    'cpu-processor': {
      key: 'cpu-processor',
      group: cpuGroup,
      animate: (elapsed, delta, m) => {
        cpuGroup.rotation.y += delta * 0.28 * m;
        for (let i = 0; i < cpuPulses.length; i++) {
          const u = (elapsed * 0.55 * m + i * 0.25) % 1;
          cpuCurves[i].getPointAt(u, _pt);
          cpuPulses[i].position.copy(_pt);
        }
      },
    },
    'geometric-rings': {
      key: 'geometric-rings',
      group: ringsGroup,
      animate: (_elapsed, delta, m) => {
        rOuter.rotation.x += delta * 0.35 * m;
        rOuter.rotation.y += delta * 0.22 * m;
        rMid.rotation.y -= delta * 0.52 * m;
        rMid.rotation.z += delta * 0.3 * m;
        rInner.rotation.x -= delta * 0.72 * m;
        rCore.rotation.y += delta * 0.85 * m;
      },
    },
    'glass-panels': {
      key: 'glass-panels',
      group: panelsGroup,
      animate: (elapsed, _delta, m) => {
        pMain.position.y = 0.06 + Math.sin(elapsed * 0.9) * 0.07 * m;
        pLeft.position.y = -0.42 + Math.cos(elapsed * 1.05) * 0.08 * m;
        pRight.position.y = 0.45 + Math.sin(elapsed * 0.95 + 1.4) * 0.08 * m;
      },
    },
  };
}
