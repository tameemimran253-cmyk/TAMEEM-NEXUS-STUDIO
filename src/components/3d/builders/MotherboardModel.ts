import * as THREE from 'three';
import { createRoundedRectShape } from '../studioPrimitives';

export type MotherboardComponentId = 'cpu' | 'gpu' | 'ram' | 'cooling' | 'circuits';

export interface MotherboardComponentMeta {
  id: MotherboardComponentId;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  specs: string[];
  cameraPos: [number, number, number];
  lookTarget: [number, number, number];
}

export const MOTHERBOARD_COMPONENTS: MotherboardComponentMeta[] = [
  {
    id: 'cpu',
    code: '01 · COMPUTE CORE',
    title: 'Central Processor (CPU)',
    subtitle: 'Socketed Multi-Core Architecture & Precision IHS',
    description:
      'Represents our core software architecture layer—coordinating deterministic business logic, clean TypeScript contracts, and responsive user state management across every web and mobile build.',
    specs: ['Socketed Brushed Aluminum IHS', 'Direct High-Speed Memory & PCIe Lanes', 'Clean State & Execution Architecture'],
    cameraPos: [-0.35, 2.35, 2.55],
    lookTarget: [-0.25, 0.35, 0.1],
  },
  {
    id: 'gpu',
    code: '02 · GRAPHICS ENGINE',
    title: 'Graphics Card (GPU)',
    subtitle: 'Dual-Fan Parallel Rendering & WebGL Pipeline',
    description:
      'Models the hardware-accelerated graphics stack behind our interactive 3D experiences—driving real-time Three.js lighting, physically based shaders, and smooth frame pacing across desktop and mobile.',
    specs: ['Dual-Rotor Metallic Cooling Shroud', 'Reinforced PCIe Interface Rail', 'Hardware-Accelerated WebGL Pipeline'],
    cameraPos: [0.35, 1.95, 3.55],
    lookTarget: [-0.1, -0.78, 0.65],
  },
  {
    id: 'ram',
    code: '03 · HIGH-SPEED MEMORY',
    title: 'Quad-Channel RAM Modules',
    subtitle: 'Low-Latency Runtime State & Caching Layer',
    description:
      'Illustrates fast data access and caching strategies—keeping client UI state, API payloads, and 3D scene resources responsive without unnecessary bottlenecks.',
    specs: ['4× Machined Aluminum Heatspreaders', 'High-Throughput Memory Bus Traces', 'Optimized Runtime Resource Pooling'],
    cameraPos: [2.45, 2.2, 2.65],
    lookTarget: [1.32, 0.28, 0.25],
  },
  {
    id: 'cooling',
    code: '04 · THERMAL & POWER',
    title: 'VRM Heatsinks & Cooling Array',
    subtitle: 'Sustained Stability & Adaptive Performance',
    description:
      'Symbolizes system resilience and thermal discipline—mirroring how we engineer adaptive rendering, off-screen render pausing, and fault-tolerant server infrastructure.',
    specs: ['Fin-Stack Anodized Aluminum Blocks', 'Multi-Phase Power Delivery Inductors', 'Adaptive Performance Regulation'],
    cameraPos: [-2.25, 2.45, 2.6],
    lookTarget: [-1.15, 1.05, 0.25],
  },
  {
    id: 'circuits',
    code: '05 · SIGNAL INTERCONNECT',
    title: 'Glowing Circuit Pathways',
    subtitle: 'Full-Stack API & Event Routing Bus',
    description:
      'Demonstrates how frontend interfaces, backend Express routes, databases, and automation hooks exchange structured payloads over clean, predictable pathways.',
    specs: ['Copper & Bronze Multi-Layer Traces', 'Animated Signal Pulse Conduits', 'Deterministic End-to-End Data Flow'],
    cameraPos: [1.65, 2.9, 3.45],
    lookTarget: [0.45, -0.35, 0.08],
  },
];

export interface MotherboardHandle {
  group: THREE.Group;
  hitTargets: THREE.Object3D[];
  pcbMat: THREE.MeshStandardMaterial;
  highlightMaterials: Record<MotherboardComponentId, THREE.MeshStandardMaterial>;
  fanBlades: THREE.Object3D[];
  signalPulses: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number; speed: number }[];
  update: (
    elapsed: number,
    delta: number,
    motionScale: number,
    selectedId: MotherboardComponentId | null,
    hoveredId: MotherboardComponentId | null
  ) => void;
}

/**
 * Builds a detailed, realistic composite 3D Motherboard with CPU, GPU, 4 RAM modules,
 * VRM heatsinks, cooling fans, instanced capacitors, glowing circuit pulses, and Layer-1 interactive hotspots.
 */
export function buildMotherboardModel(
  pcbTextures: { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture },
  cpuTexture: THREE.CanvasTexture,
  isSoftwareGl: boolean
): MotherboardHandle {
  const group = new THREE.Group();
  group.name = 'DetailedMotherboard';

  const hitTargets: THREE.Object3D[] = [];
  const fanBlades: THREE.Object3D[] = [];

  // Shared PBR Materials (clear roughness contrast between matte PCB & brushed metals)
  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTextures.map,
    emissive: new THREE.Color(0xf15a35),
    emissiveMap: pcbTextures.emissiveMap,
    emissiveIntensity: 0.55,
    roughness: 0.68,
    metalness: 0.16,
  });

  const darkMetal = new THREE.MeshPhysicalMaterial({
    color: 0x22201e,
    metalness: 0.88,
    roughness: 0.28,
    clearcoat: 0.35,
  });

  const brushedAluminum = new THREE.MeshPhysicalMaterial({
    color: 0xc8bfb2,
    metalness: 0.92,
    roughness: 0.24,
    anisotropy: 0.75,
  });

  const bronzeMetal = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.94,
    roughness: 0.22,
    anisotropy: 0.8,
  });

  // Per-component highlightable accent materials
  const makeHighlightMat = (baseHex: number) =>
    new THREE.MeshStandardMaterial({
      color: baseHex,
      emissive: new THREE.Color(0xf15a35),
      emissiveIntensity: 0.22,
      metalness: 0.78,
      roughness: 0.26,
    });

  const highlightMaterials: Record<MotherboardComponentId, THREE.MeshStandardMaterial> = {
    cpu: makeHighlightMat(0xb69a78),
    gpu: makeHighlightMat(0xb69a78),
    ram: makeHighlightMat(0xb69a78),
    cooling: makeHighlightMat(0xb69a78),
    circuits: makeHighlightMat(0xf15a35),
  };

  // =========================================================================
  // 1. MULTI-LAYER PCB BOARD CHASSIS
  // =========================================================================
  const boardW = 4.6;
  const boardH = 3.85;
  const boardD = 0.12;
  const boardShape = createRoundedRectShape(boardW, boardH, 0.14);
  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: boardD,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  boardGeo.center();

  const boardBase = new THREE.Mesh(boardGeo, darkMetal);
  boardBase.castShadow = !isSoftwareGl;
  boardBase.receiveShadow = !isSoftwareGl;
  group.add(boardBase);

  // Top PCB surface with circuit trace artwork
  const pcbTop = new THREE.Mesh(new THREE.PlaneGeometry(boardW - 0.08, boardH - 0.08), pcbMat);
  pcbTop.position.z = boardD / 2 + 0.018;
  pcbTop.receiveShadow = !isSoftwareGl;
  group.add(pcbTop);

  // Corner brass standoffs
  const standoffGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.18, 16);
  standoffGeo.rotateX(Math.PI / 2);
  [
    [-2.08, 1.7],
    [2.08, 1.7],
    [-2.08, -1.7],
    [2.08, -1.7],
  ].forEach(([sx, sy]) => {
    const s = new THREE.Mesh(standoffGeo, bronzeMetal);
    s.position.set(sx, sy, 0.02);
    group.add(s);
  });

  // =========================================================================
  // 2. CENTRAL CPU PROCESSOR & SOCKET RETENTION ASSEMBLY
  // =========================================================================
  const cpuGroup = new THREE.Group();
  cpuGroup.position.set(-0.28, 0.36, boardD / 2 + 0.02);

  // Socket frame
  const socketFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.12, 0.08), darkMetal);
  socketFrame.position.z = 0.04;
  cpuGroup.add(socketFrame);

  // Greenish-charcoal silicon substrate
  const substrate = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.92, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x262925, roughness: 0.55, metalness: 0.25 })
  );
  substrate.position.z = 0.095;
  cpuGroup.add(substrate);

  // Brushed metallic laser-etched IHS (Integrated Heat Spreader)
  const ihsTopMat = new THREE.MeshPhysicalMaterial({
    map: cpuTexture,
    metalness: 0.82,
    roughness: 0.28,
    clearcoat: 0.25,
  });
  const ihs = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.075), [
    brushedAluminum,
    brushedAluminum,
    brushedAluminum,
    brushedAluminum,
    ihsTopMat,
    brushedAluminum,
  ]);
  ihs.position.z = 0.155;
  ihs.castShadow = !isSoftwareGl;
  cpuGroup.add(ihs);

  // Illuminated retention bracket ring around CPU
  const cpuRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.66, 0.022, 12, 48),
    highlightMaterials.cpu
  );
  cpuRing.position.z = 0.12;
  cpuGroup.add(cpuRing);

  // Retention lever arm
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.88, 10), bronzeMetal);
  lever.position.set(0.62, 0, 0.08);
  cpuGroup.add(lever);

  group.add(cpuGroup);

  // =========================================================================
  // 3. DISCRETE DUAL-FAN GPU GRAPHICS CARD (PCIe Mounted)
  // =========================================================================
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(-0.12, -0.82, boardD / 2 + 0.02);

  // PCIe reinforced metal slot on board
  const pcieSlot = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.12), brushedAluminum);
  pcieSlot.position.set(-0.15, 0, 0.06);
  gpuGroup.add(pcieSlot);

  // GPU shroud body projecting upward in Z (realistic vertical card height)
  const gpuBody = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.42, 0.82), darkMetal);
  gpuBody.position.set(0.05, 0, 0.5);
  gpuBody.castShadow = !isSoftwareGl;
  gpuGroup.add(gpuBody);

  // GPU top brushed bronze backplate accent strip
  const gpuStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.68, 0.06, 0.06),
    highlightMaterials.gpu
  );
  gpuStrip.position.set(0.05, 0.22, 0.88);
  gpuGroup.add(gpuStrip);

  // Internal heatsink fin stack visible on GPU side
  for (let f = 0; f < 10; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.72), brushedAluminum);
    fin.position.set(-1.12 + f * 0.26, 0, 0.48);
    gpuGroup.add(fin);
  }

  // Dual GPU cooling fans on front face (y = -0.22 facing viewer)
  [-0.62, 0.72].forEach((fx) => {
    const fanRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 12, 32), bronzeMetal);
    fanRim.rotation.x = Math.PI / 2;
    fanRim.position.set(fx, -0.22, 0.5);
    gpuGroup.add(fanRim);

    const rotor = new THREE.Group();
    rotor.position.set(fx, -0.22, 0.5);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), darkMetal);
    rotor.add(hub);

    const bladeGeo = new THREE.BoxGeometry(0.24, 0.015, 0.065);
    for (let b = 0; b < 7; b++) {
      const ang = (b / 7) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, brushedAluminum);
      blade.position.set(Math.cos(ang) * 0.16, 0, Math.sin(ang) * 0.16);
      blade.rotation.y = -ang;
      blade.rotation.x = 0.35;
      rotor.add(blade);
    }
    gpuGroup.add(rotor);
    fanBlades.push(rotor);
  });

  group.add(gpuGroup);

  // =========================================================================
  // 4. 4x DDR5 RAM MODULES WITH ALUMINUM HEATSPREADERS
  // =========================================================================
  const ramGroup = new THREE.Group();
  ramGroup.position.set(1.32, 0.36, boardD / 2 + 0.02);

  for (let i = 0; i < 4; i++) {
    const rx = -0.36 + i * 0.24;
    // DIMM slot
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.56, 0.1), darkMetal);
    slot.position.set(rx, 0, 0.05);
    ramGroup.add(slot);

    // Tall anodized RAM module with metallic fins
    const stick = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.46, 0.52),
      i % 2 === 0 ? darkMetal : brushedAluminum
    );
    stick.position.set(rx, 0, 0.32);
    stick.castShadow = !isSoftwareGl;
    ramGroup.add(stick);

    // Top illuminated light-diffuser bar
    const lightBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 1.38, 0.055),
      highlightMaterials.ram
    );
    lightBar.position.set(rx, 0, 0.59);
    ramGroup.add(lightBar);
  }
  group.add(ramGroup);

  // =========================================================================
  // 5. VRM HEATSINKS, COOLING TOWER & REAR I/O SHIELD
  // =========================================================================
  const coolingGroup = new THREE.Group();
  coolingGroup.position.set(0, 0, boardD / 2 + 0.02);

  // Top VRM Finned Heatsink Block
  const topVrmBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.38, 0.36), darkMetal);
  topVrmBase.position.set(-0.28, 1.38, 0.18);
  coolingGroup.add(topVrmBase);

  for (let i = 0; i < 8; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.44), brushedAluminum);
    fin.position.set(-1.02 + i * 0.21, 1.38, 0.22);
    coolingGroup.add(fin);
  }

  // Left Rear I/O Armor + VRM Heatsink Tower
  const ioArmor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.92, 0.52), darkMetal);
  ioArmor.position.set(-1.78, 0.56, 0.26);
  ioArmor.castShadow = !isSoftwareGl;
  coolingGroup.add(ioArmor);

  const vrmAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.56, 0.06),
    highlightMaterials.cooling
  );
  vrmAccent.position.set(-1.52, 0.56, 0.52);
  coolingGroup.add(vrmAccent);

  // Auxiliary VRM Cooling Micro-Fan on left tower
  const auxFanRotor = new THREE.Group();
  auxFanRotor.position.set(-1.78, 0.56, 0.54);
  const auxRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 10, 28), bronzeMetal);
  auxRing.position.set(-1.78, 0.56, 0.54);
  coolingGroup.add(auxRing);
  for (let b = 0; b < 6; b++) {
    const ang = (b / 6) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.014), brushedAluminum);
    bl.position.set(Math.cos(ang) * 0.1, Math.sin(ang) * 0.1, 0);
    bl.rotation.z = ang;
    auxFanRotor.add(bl);
  }
  coolingGroup.add(auxFanRotor);
  fanBlades.push(auxFanRotor);

  // Chipset Heatsink (bottom right corner)
  const chipsetBlock = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.88, 0.22), darkMetal);
  chipsetBlock.position.set(1.42, -1.05, 0.11);
  coolingGroup.add(chipsetBlock);
  const chipsetCap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.25), bronzeMetal);
  chipsetCap.position.set(1.42, -1.05, 0.12);
  coolingGroup.add(chipsetCap);

  group.add(coolingGroup);

  // =========================================================================
  // 6. INSTANCED SMD CAPACITORS & POWER CHOKES
  // =========================================================================
  const capCoords: [number, number][] = [];
  for (let i = 0; i < 9; i++) capCoords.push([-0.98 + i * 0.18, 1.05]);
  for (let i = 0; i < 7; i++) capCoords.push([-1.18, -0.08 + i * 0.16]);
  for (let i = 0; i < 6; i++) capCoords.push([0.65, -0.25 + i * 0.2]);
  for (let i = 0; i < 6; i++) capCoords.push([-1.45 + i * 0.24, -1.52]);

  const capGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.14, 12);
  capGeo.rotateX(Math.PI / 2);
  const capInstanced = new THREE.InstancedMesh(capGeo, brushedAluminum, capCoords.length);
  const dummy = new THREE.Object3D();
  capCoords.forEach(([cx, cy], idx) => {
    dummy.position.set(cx, cy, boardD / 2 + 0.09);
    dummy.updateMatrix();
    capInstanced.setMatrixAt(idx, dummy.matrix);
  });
  capInstanced.instanceMatrix.needsUpdate = true;
  capInstanced.computeBoundingSphere();
  group.add(capInstanced);

  // =========================================================================
  // 7. ANIMATED 3D CIRCUIT SIGNAL CONDUITS & TRAVELING PULSES
  // =========================================================================
  const circuitPaths: [number, number, number][][] = [
    // CPU -> RAM
    [
      [0.24, 0.42, 0.12],
      [0.62, 0.42, 0.12],
      [0.82, 0.56, 0.12],
      [1.02, 0.56, 0.12],
    ],
    // CPU -> GPU
    [
      [-0.28, -0.18, 0.12],
      [-0.28, -0.45, 0.12],
      [-0.12, -0.58, 0.12],
      [-0.12, -0.78, 0.16],
    ],
    // CPU -> Top VRM
    [
      [-0.28, 0.88, 0.12],
      [-0.28, 1.15, 0.12],
      [-0.65, 1.32, 0.12],
    ],
    // Chipset -> GPU & RAM bus
    [
      [1.42, -0.62, 0.12],
      [1.42, -0.32, 0.12],
      [0.82, -0.32, 0.12],
      [0.82, -0.78, 0.14],
    ],
    // Left I/O -> CPU
    [
      [-1.48, 0.36, 0.14],
      [-1.15, 0.36, 0.12],
      [-0.82, 0.36, 0.12],
    ],
  ];

  const signalPulses: MotherboardHandle['signalPulses'] = [];
  const pulseGeo = new THREE.SphereGeometry(0.042, 12, 12);

  circuitPaths.forEach((pts, idx) => {
    const vectors = pts.map((p) => new THREE.Vector3(...p));
    const curve = new THREE.CatmullRomCurve3(vectors);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.014, 8, false),
      highlightMaterials.circuits
    );
    group.add(tube);

    const pulse = new THREE.Mesh(pulseGeo, highlightMaterials.circuits);
    group.add(pulse);
    signalPulses.push({
      mesh: pulse,
      curve,
      offset: idx * 0.21,
      speed: 0.38 + idx * 0.06,
    });
  });

  // =========================================================================
  // 8. LAYER-1 INTERACTIVE CLICKABLE HOTSPOT PROXIES
  // =========================================================================
  const hotspotZones: {
    id: MotherboardComponentId;
    pos: [number, number, number];
    size: [number, number, number];
  }[] = [
    { id: 'cpu', pos: [-0.28, 0.36, 0.25], size: [1.22, 1.22, 0.45] },
    { id: 'gpu', pos: [-0.08, -0.82, 0.55], size: [2.95, 0.65, 0.95] },
    { id: 'ram', pos: [1.32, 0.36, 0.38], size: [1.05, 1.65, 0.72] },
    { id: 'cooling', pos: [-1.45, 0.95, 0.35], size: [1.35, 1.85, 0.75] },
    { id: 'circuits', pos: [1.35, -1.05, 0.25], size: [1.25, 1.05, 0.45] },
  ];

  const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });
  hotspotZones.forEach((z) => {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(...z.size), invisibleMat);
    hit.position.set(...z.pos);
    hit.layers.set(1);
    hit.userData.componentId = z.id;
    group.add(hit);
    hitTargets.push(hit);
  });

  // Tilt board ergonomically like a floating sculptural hardware artifact
  group.rotation.set(-0.62, 0.06, 0.08);

  const _pt = new THREE.Vector3();

  const update = (
    elapsed: number,
    delta: number,
    motionScale: number,
    selectedId: MotherboardComponentId | null,
    hoveredId: MotherboardComponentId | null
  ) => {
    // Smooth fan rotation
    for (let i = 0; i < fanBlades.length; i++) {
      if (i < 2) {
        fanBlades[i].rotation.y += delta * (selectedId === 'gpu' ? 7.5 : 3.2) * motionScale;
      } else {
        fanBlades[i].rotation.z -= delta * (selectedId === 'cooling' ? 8.2 : 3.8) * motionScale;
      }
    }

    // Animated circuit pulses along PCB traces
    const pulseBoost = selectedId ? 1.7 : 1.0;
    for (let i = 0; i < signalPulses.length; i++) {
      const sp = signalPulses[i];
      const u = (elapsed * sp.speed * pulseBoost * motionScale + sp.offset) % 1;
      sp.curve.getPointAt(u, _pt);
      sp.mesh.position.copy(_pt);
      sp.mesh.scale.setScalar(selectedId === 'circuits' ? 1.4 : 1.0);
    }

    // Smooth PCB emissive wave when any component is selected
    const basePcbGlow = selectedId
      ? 0.85 + Math.sin(elapsed * 4.2) * 0.28 * motionScale
      : 0.42 + Math.sin(elapsed * 1.4) * 0.08 * motionScale;
    pcbMat.emissiveIntensity = THREE.MathUtils.damp(pcbMat.emissiveIntensity, basePcbGlow, 5.5, delta);

    // Highlight selected/hovered hardware module
    (Object.keys(highlightMaterials) as MotherboardComponentId[]).forEach((key) => {
      const mat = highlightMaterials[key];
      const isSelected = selectedId === key;
      const isHovered = hoveredId === key;
      const targetIntensity = isSelected
        ? 1.55 + Math.sin(elapsed * 5.0) * 0.25 * motionScale
        : isHovered
        ? 0.95
        : key === 'circuits'
        ? 0.6
        : 0.18;
      mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 7.0, delta);
    });
  };

  return {
    group,
    hitTargets,
    pcbMat,
    highlightMaterials,
    fanBlades,
    signalPulses,
    update,
  };
}
