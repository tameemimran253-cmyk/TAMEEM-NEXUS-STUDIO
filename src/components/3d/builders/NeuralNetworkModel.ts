import * as THREE from 'three';

export interface NeuralNetworkHandle {
  group: THREE.Group;
  coreHitMesh: THREE.Mesh;
  coreMat: THREE.MeshPhysicalMaterial;
  update: (
    elapsed: number,
    delta: number,
    motionScale: number,
    isCoreHovered: boolean,
    isPanelOpen: boolean
  ) => void;
}

/**
 * Builds a large real-time 3D AI Neural Network visual structure representing NEXUS AI:
 * central obsidian/bronze/orange AI core, counter-rotating gimbal rings, floating glass spheres,
 * connected glowing nodes, and animated traveling data streams.
 * (Strictly an artistic/interactive representation—never pretends to execute live neural compute.)
 */
export function buildNeuralNetworkModel(isSoftwareGl: boolean): NeuralNetworkHandle {
  const group = new THREE.Group();
  group.name = 'NexusNeuralNetwork';

  // Materials matching warm studio palette (obsidian, brushed bronze, glass, vermilion accent)
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b1917,
    emissive: new THREE.Color(0xf15a35),
    emissiveIntensity: 0.35,
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 0.8,
  });

  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.94,
    roughness: 0.22,
    anisotropy: 0.8,
  });

  const glassSphereMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5f1e9,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.42,
    roughness: 0.06,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });

  const pulseMat = new THREE.MeshStandardMaterial({
    color: 0xf15a35,
    emissive: new THREE.Color(0xf15a35),
    emissiveIntensity: 1.3,
    roughness: 0.2,
    metalness: 0.3,
  });

  // =========================================================================
  // 1. CENTRAL INTELLIGENT AI CORE (NEXUS AI)
  // =========================================================================
  const coreGroup = new THREE.Group();

  const innerCrystal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), coreMat);
  innerCrystal.castShadow = !isSoftwareGl;
  coreGroup.add(innerCrystal);

  const wireLattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.76, 1),
    new THREE.MeshBasicMaterial({
      color: 0xb69a78,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    })
  );
  coreGroup.add(wireLattice);

  const coreGlassShell = new THREE.Mesh(new THREE.SphereGeometry(0.92, 28, 28), glassSphereMat);
  coreGlassShell.renderOrder = 4;
  coreGroup.add(coreGlassShell);

  // 3 Concentric Precision Rotating Rings around Core
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 16, 72), bronzeMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.016, 14, 72), bronzeMat);
  ring2.rotation.x = Math.PI / 2.6;
  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(1.66, 0.012, 12, 72),
    new THREE.MeshStandardMaterial({
      color: 0xf15a35,
      emissive: new THREE.Color(0xf15a35),
      emissiveIntensity: 0.55,
      roughness: 0.3,
      metalness: 0.6,
    })
  );
  ring3.rotation.y = Math.PI / 3;
  coreGroup.add(ring1, ring2, ring3);

  // Clickable Layer-1 Hit Proxy for Core
  const coreHitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.22, 14, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  coreHitMesh.layers.set(1);
  coreHitMesh.userData.isNexusCore = true;
  coreGroup.add(coreHitMesh);

  group.add(coreGroup);

  // =========================================================================
  // 2. SURROUNDING MULTI-LAYER NEURAL NODES & FLOATING GLASS SPHERES
  // =========================================================================
  const nodePositions: THREE.Vector3[] = [];
  const nodeCount = 26;
  for (let i = 0; i < nodeCount; i++) {
    // Fibonacci sphere distribution in two concentric orbital shells
    const shell = i < 12 ? 2.15 : 3.25;
    const idx = i < 12 ? i : i - 12;
    const total = i < 12 ? 12 : nodeCount - 12;
    const y = 1 - (idx / (total - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = idx * 2.3999632 + (i >= 12 ? 0.6 : 0);
    nodePositions.push(
      new THREE.Vector3(Math.cos(theta) * r * shell * 1.15, y * shell * 0.78, Math.sin(theta) * r * shell * 0.88)
    );
  }

  // Instanced solid bronze/obsidian inner nodes
  const nodeGeo = new THREE.SphereGeometry(0.088, 16, 16);
  const nodeMat = new THREE.MeshStandardMaterial({
    roughness: 0.25,
    metalness: 0.85,
  });
  const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);

  // Floating glass encasements on select nodes
  const glassNodeWraps: { mesh: THREE.Mesh; basePos: THREE.Vector3; phase: number }[] = [];
  const glassWrapGeo = new THREE.SphereGeometry(0.18, 18, 18);

  const dummy = new THREE.Object3D();
  const nodeColors = [new THREE.Color(0xb69a78), new THREE.Color(0xf15a35), new THREE.Color(0xeae3d8)];

  nodePositions.forEach((pos, idx) => {
    dummy.position.copy(pos);
    dummy.scale.setScalar(idx < 12 ? 1.1 : 0.85);
    dummy.updateMatrix();
    nodeInstanced.setMatrixAt(idx, dummy.matrix);
    nodeInstanced.setColorAt(idx, nodeColors[idx % nodeColors.length]);

    if (idx % 3 === 0) {
      const gSphere = new THREE.Mesh(glassWrapGeo, glassSphereMat);
      gSphere.position.copy(pos);
      gSphere.renderOrder = 3;
      group.add(gSphere);
      glassNodeWraps.push({ mesh: gSphere, basePos: pos.clone(), phase: idx * 0.65 });
    }
  });
  nodeInstanced.instanceMatrix.needsUpdate = true;
  if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true;
  nodeInstanced.computeBoundingSphere();
  group.add(nodeInstanced);

  // =========================================================================
  // 3. PULSATING SYNAPSE CONNECTIONS (LINE SEGMENTS) + ANIMATED DATA STREAMS
  // =========================================================================
  const linePositions: number[] = [];
  const dataCurves: THREE.CatmullRomCurve3[] = [];
  const origin = new THREE.Vector3(0, 0, 0);

  // Connect inner shell nodes to central core & cross-connect nearest outer nodes
  for (let i = 0; i < 12; i++) {
    const a = nodePositions[i];
    linePositions.push(0, 0, 0, a.x, a.y, a.z);

    if (i % 2 === 0) {
      const mid = a.clone().multiplyScalar(0.5);
      mid.y += i % 4 === 0 ? 0.28 : -0.24;
      dataCurves.push(new THREE.CatmullRomCurve3([origin.clone(), mid, a.clone()]));
    }

    // Link each inner node to 2 outer nodes
    const outerA = nodePositions[12 + (i % (nodeCount - 12))];
    const outerB = nodePositions[12 + ((i + 3) % (nodeCount - 12))];
    linePositions.push(a.x, a.y, a.z, outerA.x, outerA.y, outerA.z);
    linePositions.push(a.x, a.y, a.z, outerB.x, outerB.y, outerB.z);

    if (i % 3 === 0) {
      const midOut = new THREE.Vector3().lerpVectors(a, outerA, 0.5);
      midOut.z += 0.22;
      dataCurves.push(new THREE.CatmullRomCurve3([a.clone(), midOut, outerA.clone()]));
    }
  }

  const linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const linesMat = new THREE.LineBasicMaterial({
    color: 0xb69a78,
    transparent: true,
    opacity: 0.36,
  });
  const networkLines = new THREE.LineSegments(linesGeo, linesMat);
  group.add(networkLines);

  // Animated Data Stream Orbs traveling along curves
  const streamPulses: { mesh: THREE.Mesh; curveIdx: number; offset: number; speed: number }[] = [];
  const pulseGeo = new THREE.SphereGeometry(0.052, 12, 12);
  dataCurves.forEach((_, cIdx) => {
    const orb = new THREE.Mesh(pulseGeo, pulseMat);
    group.add(orb);
    streamPulses.push({
      mesh: orb,
      curveIdx: cIdx,
      offset: (cIdx * 0.19) % 1,
      speed: 0.34 + (cIdx % 4) * 0.08,
    });
  });

  const _pt = new THREE.Vector3();

  const update = (
    elapsed: number,
    delta: number,
    motionScale: number,
    isCoreHovered: boolean,
    isPanelOpen: boolean
  ) => {
    // Core spin & hover/open feedback
    innerCrystal.rotation.y += delta * (isCoreHovered || isPanelOpen ? 0.95 : 0.38) * motionScale;
    innerCrystal.rotation.x += delta * 0.22 * motionScale;
    wireLattice.rotation.y -= delta * 0.28 * motionScale;
    wireLattice.rotation.z += delta * 0.18 * motionScale;

    ring1.rotation.z = elapsed * 0.45 * motionScale;
    ring1.rotation.x = Math.sin(elapsed * 0.35) * 0.35 * motionScale;
    ring2.rotation.y = -elapsed * 0.52 * motionScale;
    ring3.rotation.x = elapsed * 0.32 * motionScale;
    ring3.rotation.z = -elapsed * 0.4 * motionScale;

    const targetCoreScale = isPanelOpen ? 1.12 : isCoreHovered ? 1.08 : 1.0;
    const nextScale = THREE.MathUtils.damp(coreGroup.scale.x, targetCoreScale, 6.5, delta);
    coreGroup.scale.setScalar(nextScale);

    const targetEmissive = isPanelOpen
      ? 1.05 + Math.sin(elapsed * 3.8) * 0.2 * motionScale
      : isCoreHovered
      ? 0.82
      : 0.36 + Math.sin(elapsed * 2.0) * 0.1 * motionScale;
    coreMat.emissiveIntensity = THREE.MathUtils.damp(coreMat.emissiveIntensity, targetEmissive, 6.0, delta);

    // Subtle network line pulse
    linesMat.opacity = 0.28 + Math.sin(elapsed * 1.8) * 0.1 * motionScale + (isPanelOpen ? 0.14 : 0);

    // Gentle float on glass encasements
    for (let i = 0; i < glassNodeWraps.length; i++) {
      const g = glassNodeWraps[i];
      g.mesh.position.y = g.basePos.y + Math.sin(elapsed * 1.1 + g.phase) * 0.06 * motionScale;
    }

    // Data stream pulses
    for (let i = 0; i < streamPulses.length; i++) {
      const sp = streamPulses[i];
      const u = (elapsed * sp.speed * motionScale + sp.offset) % 1;
      dataCurves[sp.curveIdx].getPointAt(u, _pt);
      sp.mesh.position.copy(_pt);
    }
  };

  return {
    group,
    coreHitMesh,
    coreMat,
    update,
  };
}
