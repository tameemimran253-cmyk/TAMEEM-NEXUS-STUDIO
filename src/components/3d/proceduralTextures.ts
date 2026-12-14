import * as THREE from 'three';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Generates the original Tameem Nexus Studio mobile interface displayed inside the central 3D smartphone.
 */
export function createPhoneScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  // Base Obsidian-Charcoal OLED canvas
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#141311');
  bgGrad.addColorStop(0.45, '#0F0E0D');
  bgGrad.addColorStop(1, '#1A1714');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle warm top studio aura
  const radial = ctx.createRadialGradient(384, 340, 40, 384, 340, 440);
  radial.addColorStop(0, 'rgba(241, 90, 53, 0.22)');
  radial.addColorStop(0.55, 'rgba(182, 154, 120, 0.08)');
  radial.addColorStop(1, 'rgba(11, 11, 11, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, canvas.width, 820);

  // Status bar
  ctx.fillStyle = '#EAE3D8';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('09:41', 64, 78);
  ctx.fillStyle = '#B69A78';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('TNS · 5G', canvas.width - 64, 78);
  ctx.textAlign = 'left';

  // Top Hairline & Studio Wordmark
  ctx.strokeStyle = 'rgba(245, 241, 233, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 132);
  ctx.lineTo(canvas.width - 56, 132);
  ctx.stroke();

  ctx.fillStyle = '#B69A78';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('TAMEEM NEXUS STUDIO', 56, 186);

  // Editorial Serif Display Headline
  ctx.fillStyle = '#F5F1E9';
  ctx.font = '400 76px "DM Serif Display", Georgia, serif';
  ctx.fillText('Digital Craft', 56, 286);
  ctx.fillText('In Motion.', 56, 368);

  // Subtle orange accent rule
  ctx.fillStyle = '#F15A35';
  ctx.fillRect(56, 408, 92, 5);

  ctx.fillStyle = '#CFC6B8';
  ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Web · Mobile · Automation · AI', 56, 464);

  // Central Sculptural Warm Ivory Exhibition Card inside phone
  drawRoundedRect(ctx, 56, 520, canvas.width - 112, 410, 34);
  ctx.fillStyle = '#F5F1E9';
  ctx.fill();

  // Inner card header
  ctx.fillStyle = '#171717';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('EXHIBITION ARCHIVE', 96, 578);
  ctx.fillStyle = '#F15A35';
  ctx.textAlign = 'right';
  ctx.fillText('2026', canvas.width - 96, 578);
  ctx.textAlign = 'left';

  // Architectural wave curve graphic inside ivory card
  ctx.strokeStyle = 'rgba(23, 23, 23, 0.1)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const gy = 635 + i * 52;
    ctx.beginPath();
    ctx.moveTo(96, gy);
    ctx.lineTo(canvas.width - 96, gy);
    ctx.stroke();
  }

  // Smooth vermilion telemetry curve
  ctx.beginPath();
  ctx.moveTo(96, 790);
  ctx.bezierCurveTo(210, 770, 260, 650, 384, 695);
  ctx.bezierCurveTo(500, 740, 560, 615, canvas.width - 96, 655);
  ctx.strokeStyle = '#F15A35';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Secondary bronze curve
  ctx.beginPath();
  ctx.moveTo(96, 815);
  ctx.bezierCurveTo(220, 795, 310, 720, 420, 745);
  ctx.bezierCurveTo(530, 770, 590, 690, canvas.width - 96, 710);
  ctx.strokeStyle = '#B69A78';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Focal dot on curve
  ctx.beginPath();
  ctx.arc(542, 666, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#F15A35';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(542, 666, 22, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(241, 90, 53, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#171717';
  ctx.font = '400 38px "DM Serif Display", Georgia, serif';
  ctx.fillText('Interactive Systems', 96, 888);

  // Lower Capabilities Rows
  const rows = [
    { num: '01', name: 'Web Architecture', meta: 'React · Three.js' },
    { num: '02', name: 'Mobile Applications', meta: 'iOS · Android' },
    { num: '03', name: 'Software Automation', meta: 'APIs · Pipelines' },
    { num: '04', name: 'AI Agent Services', meta: 'Gemini · Agents' },
  ];

  rows.forEach((row, idx) => {
    const ry = 985 + idx * 106;
    drawRoundedRect(ctx, 56, ry, canvas.width - 112, 86, 22);
    ctx.fillStyle = idx === 0 ? 'rgba(245, 241, 233, 0.1)' : 'rgba(245, 241, 233, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(182, 154, 120, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = idx === 0 ? '#F15A35' : '#B69A78';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText(row.num, 88, ry + 51);

    ctx.fillStyle = '#F5F1E9';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.name, 146, ry + 51);

    ctx.fillStyle = '#A69D8F';
    ctx.font = '400 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(row.meta, canvas.width - 88, ry + 51);
    ctx.textAlign = 'left';
  });

  // Bottom home gesture indicator
  drawRoundedRect(ctx, canvas.width / 2 - 110, canvas.height - 46, 220, 10, 5);
  ctx.fillStyle = 'rgba(245, 241, 233, 0.45)';
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates crisp procedural UI CanvasTextures for each of the 6 floating 3D interface cards.
 */
export function createInterfaceCardTexture(
  cardId: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (cardId === 'card-web') {
    // Warm Ivory Editorial Website Preview
    ctx.fillStyle = '#F5F1E9';
    ctx.fillRect(0, 0, 768, 512);

    // Browser chrome bar
    ctx.fillStyle = '#EAE3D8';
    ctx.fillRect(0, 0, 768, 56);
    ['#171717', '#B69A78', '#F15A35'].forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(34 + i * 24, 28, 6, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });
    ctx.fillStyle = '#6B645A';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('tameemnexus.studio', 124, 34);

    // Editorial layout content
    ctx.fillStyle = '#B69A78';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText('01 · WEB ARCHITECTURE', 48, 110);

    ctx.fillStyle = '#171717';
    ctx.font = '400 54px "DM Serif Display", Georgia, serif';
    ctx.fillText('Spatial Web', 48, 174);
    ctx.fillText('Platforms.', 48, 232);

    // CTA block
    drawRoundedRect(ctx, 48, 268, 196, 48, 8);
    ctx.fillStyle = '#F15A35';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Explore System', 82, 298);

    // Right architectural preview panel
    drawRoundedRect(ctx, 412, 86, 308, 250, 14);
    ctx.fillStyle = '#171717';
    ctx.fill();
    // Geometric inner lines
    ctx.strokeStyle = '#B69A78';
    ctx.lineWidth = 2;
    ctx.strokeRect(444, 118, 244, 128);
    ctx.beginPath();
    ctx.moveTo(444, 246);
    ctx.lineTo(566, 118);
    ctx.lineTo(688, 246);
    ctx.stroke();
    ctx.fillStyle = '#F5F1E9';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('REACT · THREE.JS · 60 FPS', 444, 298);

    // Footer metric strip
    ctx.strokeStyle = 'rgba(23, 23, 23, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(48, 382);
    ctx.lineTo(720, 382);
    ctx.stroke();

    const cols = ['RESPONSIVE', 'ACCESSIBLE', 'FULL-STACK'];
    cols.forEach((label, idx) => {
      ctx.fillStyle = '#171717';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, 48 + idx * 230, 434);
      ctx.fillStyle = '#756C60';
      ctx.font = '400 15px "JetBrains Mono", monospace';
      ctx.fillText(`0${idx + 1} / VERIFIED`, 48 + idx * 230, 462);
    });
  } else if (cardId === 'card-app') {
    // Charcoal Mobile Interface Card
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, 768, 512);

    ctx.fillStyle = '#B69A78';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('02 · MOBILE APPLICATION', 48, 66);

    ctx.fillStyle = '#F5F1E9';
    ctx.font = '400 44px "DM Serif Display", Georgia, serif';
    ctx.fillText('iOS & Android Systems', 48, 124);

    // Three staggered mini screen previews inside card
    const screens = [
      { x: 48, y: 164, accent: '#F15A35', title: 'Overview' },
      { x: 280, y: 150, accent: '#B69A78', title: 'Activity' },
      { x: 512, y: 174, accent: '#F5F1E9', title: 'Sync' },
    ];
    screens.forEach((s, i) => {
      drawRoundedRect(ctx, s.x, s.y, 208, 294, 24);
      ctx.fillStyle = i === 1 ? '#1E1D1B' : '#0B0B0B';
      ctx.fill();
      ctx.strokeStyle = i === 1 ? 'rgba(241, 90, 53, 0.5)' : 'rgba(182, 154, 120, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = s.accent;
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillText(s.title.toUpperCase(), s.x + 22, s.y + 44);

      // Clean bars / wave
      for (let b = 0; b < 5; b++) {
        const bh = 38 + ((b * 37 + i * 29) % 95);
        drawRoundedRect(ctx, s.x + 24 + b * 32, s.y + 190 - bh, 18, bh, 5);
        ctx.fillStyle = b === 3 ? '#F15A35' : 'rgba(245, 241, 233, 0.22)';
        ctx.fill();
      }
      ctx.fillStyle = '#EAE3D8';
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(i === 0 ? 'Native Flow' : i === 1 ? 'Real-Time' : 'Cloud Auth', s.x + 22, s.y + 252);
    });
  } else if (cardId === 'card-ai') {
    // Obsidian AI Conversational Panel
    ctx.fillStyle = '#0E0E0E';
    ctx.fillRect(0, 0, 768, 512);

    ctx.fillStyle = '#F15A35';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('03 · AI AGENT INTERFACE', 48, 66);

    ctx.fillStyle = '#F5F1E9';
    ctx.font = '400 42px "DM Serif Display", Georgia, serif';
    ctx.fillText('Conversational Intelligence', 48, 122);

    // User query bubble
    drawRoundedRect(ctx, 210, 158, 510, 76, 16);
    ctx.fillStyle = '#22201D';
    ctx.fill();
    ctx.fillStyle = '#F5F1E9';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Plan an automated lead triage & AI assistant flow.', 238, 204);

    // Assistant response panel
    drawRoundedRect(ctx, 48, 258, 672, 206, 18);
    ctx.fillStyle = '#181715';
    ctx.fill();
    ctx.strokeStyle = 'rgba(241, 90, 53, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#B69A78';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText('NEXUS AGENT · STRUCTURED PLAN', 78, 298);

    ctx.fillStyle = '#F5F1E9';
    ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('1. Capture scope via API & validate project metadata.', 78, 344);
    ctx.fillText('2. Route context to Gemini reasoning endpoint.', 78, 384);
    ctx.fillText('3. Deliver tailored technical roadmap & quote.', 78, 424);
  } else if (cardId === 'card-automation') {
    // Soft Cream Automation Workflow Diagram
    ctx.fillStyle = '#EAE3D8';
    ctx.fillRect(0, 0, 768, 512);

    ctx.fillStyle = '#171717';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('04 · SOFTWARE AUTOMATION', 48, 66);

    ctx.font = '400 44px "DM Serif Display", Georgia, serif';
    ctx.fillText('Connected Data Pathways', 48, 124);

    // Connecting curves
    ctx.strokeStyle = '#F15A35';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(212, 256);
    ctx.bezierCurveTo(260, 256, 260, 210, 308, 210);
    ctx.moveTo(212, 256);
    ctx.bezierCurveTo(260, 256, 260, 336, 308, 336);
    ctx.moveTo(486, 210);
    ctx.bezierCurveTo(525, 210, 525, 272, 560, 272);
    ctx.moveTo(486, 336);
    ctx.bezierCurveTo(525, 336, 525, 272, 560, 272);
    ctx.stroke();

    // Nodes
    const nodes = [
      { x: 48, y: 212, w: 164, h: 88, label: 'WEBHOOK', sub: 'Enquiry In', dark: true },
      { x: 308, y: 166, w: 178, h: 88, label: 'AI ROUTER', sub: 'Classify', dark: false },
      { x: 308, y: 292, w: 178, h: 88, label: 'DATABASE', sub: 'Persist JSON', dark: false },
      { x: 560, y: 228, w: 160, h: 88, label: 'DISPATCH', sub: 'Notify Team', dark: true },
    ];
    nodes.forEach((n) => {
      drawRoundedRect(ctx, n.x, n.y, n.w, n.h, 14);
      ctx.fillStyle = n.dark ? '#171717' : '#F5F1E9';
      ctx.fill();
      ctx.strokeStyle = n.dark ? '#F15A35' : '#B69A78';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = n.dark ? '#F15A35' : '#8A6F50';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(n.label, n.x + 18, n.y + 36);

      ctx.fillStyle = n.dark ? '#F5F1E9' : '#171717';
      ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(n.sub, n.x + 18, n.y + 66);
    });

    ctx.fillStyle = '#5E574E';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('EVENT-DRIVEN ORCHESTRATION · NODE.JS · PYTHON · APIS', 48, 456);
  } else if (cardId === 'card-code') {
    // Charcoal Code & Architecture Panel
    ctx.fillStyle = '#171717';
    ctx.fillRect(0, 0, 768, 512);

    ctx.fillStyle = '#242220';
    ctx.fillRect(0, 0, 768, 54);
    ctx.fillStyle = '#F5F1E9';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('architecture/spatialEngine.ts', 44, 34);

    const lines = [
      { n: '01', text: 'import * as THREE from "three";', c: '#B69A78' },
      { n: '02', text: 'export interface StudioSceneConfig {', c: '#F15A35' },
      { n: '03', text: '  lighting: "gallery-three-point";', c: '#EAE3D8' },
      { n: '04', text: '  adaptiveQuality: boolean;', c: '#EAE3D8' },
      { n: '05', text: '  damping: 0.08;', c: '#F5F1E9' },
      { n: '06', text: '}', c: '#F15A35' },
      { n: '07', text: '', c: '#EAE3D8' },
      { n: '08', text: 'export function composeExhibition(cfg) {', c: '#F5F1E9' },
      { n: '09', text: '  const env = buildRoomEnvironment(gl);', c: '#B69A78' },
      { n: '10', text: '  return mountInteractiveStage(env, cfg);', c: '#F15A35' },
      { n: '11', text: '}', c: '#F5F1E9' },
    ];
    lines.forEach((line, i) => {
      const y = 104 + i * 34;
      ctx.fillStyle = '#6B655D';
      ctx.font = '400 16px "JetBrains Mono", monospace';
      ctx.fillText(line.n, 40, y);
      ctx.fillStyle = line.c;
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(line.text, 88, y);
    });
  } else {
    // Spatial UI Component Deck (Warm Ivory)
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, 768, 512);

    ctx.fillStyle = '#B69A78';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('06 · DESIGN SYSTEM TOKENS', 48, 66);

    ctx.fillStyle = '#171717';
    ctx.font = '400 120px "DM Serif Display", Georgia, serif';
    ctx.fillText('Aa', 48, 212);

    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DM Serif Display', 238, 140);
    ctx.fillStyle = '#6B645A';
    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Paired with Plus Jakarta Sans', 238, 174);
    ctx.fillText('& JetBrains Mono numerals.', 238, 204);

    // Palette Swatches
    const swatches = [
      { hex: '#F5F1E9', name: 'Ivory', border: '#D4CCC0' },
      { hex: '#EAE3D8', name: 'Cream', border: '#C9BFB0' },
      { hex: '#171717', name: 'Charcoal', border: '#171717' },
      { hex: '#B69A78', name: 'Bronze', border: '#B69A78' },
      { hex: '#F15A35', name: 'Orange', border: '#F15A35' },
    ];
    swatches.forEach((sw, idx) => {
      const sx = 48 + idx * 136;
      drawRoundedRect(ctx, sx, 268, 118, 128, 14);
      ctx.fillStyle = sw.hex;
      ctx.fill();
      ctx.strokeStyle = sw.border;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#171717';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sw.name, sx, 426);
      ctx.fillStyle = '#756C60';
      ctx.font = '400 14px "JetBrains Mono", monospace';
      ctx.fillText(sw.hex, sx, 452);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Soft radial ambient ground contact shadow texture.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 18, 256, 256, 240);
  grad.addColorStop(0, 'rgba(23, 20, 16, 0.34)');
  grad.addColorStop(0.45, 'rgba(23, 20, 16, 0.14)');
  grad.addColorStop(0.8, 'rgba(23, 20, 16, 0.03)');
  grad.addColorStop(1, 'rgba(23, 20, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an editorial workstation / live code & studio preview display texture for the 3D Laptop.
 */
export function createLaptopScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#11100F';
  ctx.fillRect(0, 0, 1024, 640);

  // Top bar
  ctx.fillStyle = '#1A1816';
  ctx.fillRect(0, 0, 1024, 44);
  ['#F15A35', '#B69A78', '#EAE3D8'].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(28 + i * 20, 22, 5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });
  ctx.fillStyle = '#B69A78';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('TAMEEM NEXUS STUDIO — ENGINEERING WORKSPACE', 108, 27);

  // Left Code Editor Pane
  ctx.fillStyle = '#151412';
  ctx.fillRect(20, 62, 510, 554);
  ctx.strokeStyle = 'rgba(182, 154, 120, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 62, 510, 554);

  const codeLines = [
    { t: 'export class NexusExhibitionStage {', c: '#F15A35' },
    { t: '  private renderer: THREE.WebGLRenderer;', c: '#B69A78' },
    { t: '  private environment = "RoomEnvironment";', c: '#EAE3D8' },
    { t: '', c: '#EAE3D8' },
    { t: '  composeSpatialWorld(viewport: Metrics) {', c: '#F5F1E9' },
    { t: '    this.mountSmartphoneCore({ scale: 1.0 });', c: '#D6CFC4' },
    { t: '    this.mountMotherboard({ interactive: true });', c: '#D6CFC4' },
    { t: '    this.mountNeuralLattice({ nodes: 36 });', c: '#D6CFC4' },
    { t: '    this.syncScrollChoreography(8);', c: '#F15A35' },
    { t: '  }', c: '#F5F1E9' },
    { t: '', c: '#EAE3D8' },
    { t: '  dampCameraFocus(target: Vector3, dt: number) {', c: '#F5F1E9' },
    { t: '    return smoothDamp(this.camera, target, dt);', c: '#B69A78' },
    { t: '  }', c: '#F5F1E9' },
    { t: '}', c: '#F15A35' },
  ];

  codeLines.forEach((line, idx) => {
    const y = 104 + idx * 32;
    ctx.fillStyle = '#5E574E';
    ctx.font = '400 14px "JetBrains Mono", monospace';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 36, y);
    ctx.fillStyle = line.c;
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(line.t, 74, y);
  });

  // Right Live Interactive Preview Pane
  drawRoundedRect(ctx, 552, 62, 452, 330, 14);
  ctx.fillStyle = '#F5F1E9';
  ctx.fill();

  ctx.fillStyle = '#8A6F50';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('LIVE VIEWPORT PREVIEW', 580, 102);

  ctx.fillStyle = '#171717';
  ctx.font = '400 44px "DM Serif Display", Georgia, serif';
  ctx.fillText('Future Digital', 580, 162);
  ctx.fillText('Architecture.', 580, 210);

  // Subtle geometric diagram in preview
  ctx.strokeStyle = '#B69A78';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(886, 200, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(886, 200, 34, 0, Math.PI * 2);
  ctx.strokeStyle = '#F15A35';
  ctx.stroke();

  drawRoundedRect(ctx, 580, 250, 164, 42, 8);
  ctx.fillStyle = '#171717';
  ctx.fill();
  ctx.fillStyle = '#F5F1E9';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Explore Systems', 606, 276);

  // Lower right telemetry bar panel
  drawRoundedRect(ctx, 552, 412, 452, 204, 14);
  ctx.fillStyle = '#191816';
  ctx.fill();
  ctx.strokeStyle = 'rgba(241, 90, 53, 0.35)';
  ctx.stroke();

  ctx.fillStyle = '#B69A78';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('SYSTEM DISCIPLINES · REACT · THREE.JS · NODE', 578, 448);

  const bars = [0.72, 0.88, 0.64, 0.94, 0.8, 0.91, 0.76, 0.86];
  bars.forEach((h, i) => {
    const bh = h * 110;
    drawRoundedRect(ctx, 582 + i * 50, 584 - bh, 26, bh, 5);
    ctx.fillStyle = i === 3 || i === 5 ? '#F15A35' : 'rgba(234, 227, 216, 0.28)';
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic matte-black PCB texture with bronze/copper circuit traces and subtle orange signal buses.
 */
export function createMotherboardPCBTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = size;
  emCanvas.height = size;
  const eCtx = emCanvas.getContext('2d')!;

  // Matte obsidian charcoal solder mask base
  cCtx.fillStyle = '#151514';
  cCtx.fillRect(0, 0, size, size);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Subtle micro-grid silkscreen
  cCtx.strokeStyle = 'rgba(182, 154, 120, 0.07)';
  cCtx.lineWidth = 1;
  for (let i = 0; i <= size; i += 32) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i, size);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(0, i);
    cCtx.lineTo(size, i);
    cCtx.stroke();
  }

  // Deterministic orthogonal + 45-degree PCB copper traces connecting CPU center to RAM, GPU, I/O, and VRM
  const tracePaths: [number, number][][] = [
    // CPU to RAM bus (right)
    [[480, 410], [560, 410], [600, 370], [720, 370]],
    [[480, 430], [570, 430], [610, 390], [720, 390]],
    [[480, 450], [580, 450], [620, 410], [720, 410]],
    [[480, 470], [580, 470], [620, 490], [720, 490]],
    [[480, 490], [570, 490], [610, 520], [720, 520]],
    // CPU to GPU PCIe lanes (downward)
    [[370, 510], [370, 620], [340, 650], [340, 740]],
    [[390, 510], [390, 620], [365, 650], [365, 740]],
    [[410, 510], [410, 620], [390, 650], [390, 740]],
    [[430, 510], [430, 620], [415, 650], [415, 740]],
    [[450, 510], [450, 610], [480, 640], [480, 740]],
    [[470, 510], [470, 600], [510, 640], [510, 740]],
    // CPU to Top VRM power rails
    [[360, 340], [360, 230], [320, 190], [320, 140]],
    [[390, 340], [390, 230], [370, 190], [370, 140]],
    [[420, 340], [420, 230], [440, 190], [440, 140]],
    [[450, 340], [450, 230], [490, 190], [490, 140]],
    // Left I/O bus
    [[320, 390], [210, 390], [170, 350], [110, 350]],
    [[320, 420], [200, 420], [160, 450], [110, 450]],
    [[320, 450], [210, 450], [170, 500], [110, 500]],
    // Chipset corner links
    [[520, 520], [610, 610], [740, 610], [810, 680]],
    [[540, 500], [630, 590], [760, 590], [840, 670]],
    [[740, 720], [740, 820], [650, 880], [250, 880]],
  ];

  tracePaths.forEach((pts, idx) => {
    const isSignalBus = idx % 3 === 0;
    cCtx.strokeStyle = isSignalBus ? '#C99668' : '#73604B';
    cCtx.lineWidth = isSignalBus ? 3.5 : 2;
    cCtx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? cCtx.moveTo(x, y) : cCtx.lineTo(x, y)));
    cCtx.stroke();

    // Emissive glow on signal buses
    if (isSignalBus) {
      eCtx.strokeStyle = idx % 2 === 0 ? '#F15A35' : '#B69A78';
      eCtx.lineWidth = 3.5;
      eCtx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? eCtx.moveTo(x, y) : eCtx.lineTo(x, y)));
      eCtx.stroke();
    }

    // Via solder pads at endpoints
    const last = pts[pts.length - 1];
    cCtx.beginPath();
    cCtx.arc(last[0], last[1], 5, 0, Math.PI * 2);
    cCtx.fillStyle = '#B69A78';
    cCtx.fill();
  });

  // Silkscreen markings
  cCtx.strokeStyle = 'rgba(234, 227, 216, 0.24)';
  cCtx.lineWidth = 2;
  cCtx.strokeRect(42, 42, size - 84, size - 84);

  cCtx.fillStyle = 'rgba(234, 227, 216, 0.55)';
  cCtx.font = '600 18px "JetBrains Mono", monospace';
  cCtx.fillText('TNS-ARCHITECTURE // SYSTEM BOARD', 72, 956);
  cCtx.fillStyle = '#B69A78';
  cCtx.fillText('PCIe GEN5 · DDR5 · THERMAL BUS', 640, 956);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(maxAnisotropy, 8);
  map.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = Math.min(maxAnisotropy, 4);
  emissiveMap.needsUpdate = true;

  return { map, emissiveMap };
}

/**
 * Generates brushed metallic laser-etched markings for the central 3D CPU Processor IHS.
 */
export function createCPUHeatspreaderTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#D4CCC0');
  grad.addColorStop(0.5, '#AFA596');
  grad.addColorStop(1, '#8A8072');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Brushed horizontal grain lines
  ctx.strokeStyle = 'rgba(23, 23, 23, 0.06)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Etched border & pin-1 triangle
  ctx.strokeStyle = 'rgba(23, 23, 23, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 440, 440);

  ctx.fillStyle = '#F15A35';
  ctx.beginPath();
  ctx.moveTo(56, 456);
  ctx.lineTo(96, 456);
  ctx.lineTo(56, 416);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#171717';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('TAMEEM NEXUS', 72, 165);
  ctx.font = '400 54px "DM Serif Display", Georgia, serif';
  ctx.fillText('NEXUS CORE', 72, 240);
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#3B3630';
  ctx.fillText('ARCHITECTURAL COMPUTE DIE', 72, 295);
  ctx.fillText('16-CORE · HIGH BANDWIDTH', 72, 330);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a translucent glass/holographic UI card texture for spatial floating panels.
 */
export function createGlassHUDTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 640, 420);
  drawRoundedRect(ctx, 12, 12, 616, 396, 26);
  ctx.fillStyle = 'rgba(23, 22, 20, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 241, 233, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top accent bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(46, 46, 68, 5);

  ctx.fillStyle = '#B69A78';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(subtitle.toUpperCase(), 46, 86);

  ctx.fillStyle = '#F5F1E9';
  ctx.font = '400 42px "DM Serif Display", Georgia, serif';
  ctx.fillText(title, 46, 144);

  // Subtle signal waveform
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let x = 46; x <= 590; x += 12) {
    const norm = (x - 46) / 544;
    const y = 265 + Math.sin(norm * Math.PI * 4) * 32 + Math.cos(norm * Math.PI * 7) * 14;
    if (x === 46) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Bottom hairline grid
  ctx.strokeStyle = 'rgba(245, 241, 233, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(46, 342);
  ctx.lineTo(594, 342);
  ctx.stroke();

  ctx.fillStyle = '#EAE3D8';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('SPATIAL INTERFACE · REAL-TIME WEBGL', 46, 376);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

