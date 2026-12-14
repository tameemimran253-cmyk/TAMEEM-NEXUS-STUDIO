export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  tagline: string;
  description: string;
  technologies: string[];
  features: string[];
  metrics: string;
  ctaText: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  conceptLabel: string;
  isDemoConcept: boolean;
  year: string;
  client: string;
  description: string;
  impact: string;
  architectureNotes: string;
  tags: string[];
  stats: { label: string; value: string }[];
  accentColor: string;
  image: string;
  imageAlt: string;
  deviceFrame: 'browser' | 'mobile' | 'spatial' | 'workflow';
}

export interface ProcessStep {
  number: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
}

export interface ExhibitionCardSpec {
  id: string;
  index: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  capabilities: string[];
  serviceId: string;
  ctaLabel: string;
  theme: 'ivory' | 'charcoal' | 'cream' | 'obsidian';
}

export const studioInfo = {
  name: 'TAMEEM NEXUS STUDIO',
  founder: 'Mohammad Tameem Imran',
  founderTitle: 'Founder & Creative Technologist',
  location: 'Lucknow, Uttar Pradesh, India',
  phone: '+91 89572 17120',
  phoneNumber: '8957217120',
  phoneRaw: '+918957217120',
  whatsapp: '+91 75058 56967',
  whatsappNumber: '7505856967',
  whatsappRaw: '+917505856967',
  whatsappUrl: 'https://wa.me/917505856967',
  email: 'tameemimran253@gmail.com',
  heroHeadlineLine1: 'TAMEEM',
  heroHeadlineLine2: 'NEXUS STUDIO',
  heroSupportingHeadline: 'WE CREATE DIGITAL EXPERIENCES THAT MOVE IDEAS FORWARD.',
  heroDescription:
    'Web development, intelligent applications, software automation, and AI-powered experiences.',
  aboutTitle: 'A NEW PERSPECTIVE ON DIGITAL CREATION.',
  aboutDescription:
    'Tameem Nexus Studio is a digital technology and creative development studio crafting custom websites, mobile applications, workflow automation systems, and intelligent AI interfaces. We approach software like industrial design—balancing structural clarity, tactile motion, and dependable full-stack engineering.',
  contactHeading: 'Start a Project Enquiry',
  copyright: '© 2026 Tameem Nexus Studio. All rights reserved.',
};

export const exhibitionCardsData: ExhibitionCardSpec[] = [
  {
    id: 'card-web',
    index: '01',
    category: 'Website Preview',
    title: 'Editorial Web Architecture',
    subtitle: 'Interactive browser systems built with React, TypeScript, and Three.js',
    description:
      'Responsive full-stack websites combining sculptural editorial typography, real-time 3D WebGL compositions, and clean engineering for fast, accessible performance across every screen.',
    capabilities: [
      'Custom React & TypeScript architecture',
      'Hardware-accelerated 3D & motion design',
      'Structured SEO & accessible UI systems',
    ],
    serviceId: 'web-dev',
    ctaLabel: 'Explore Web Development',
    theme: 'ivory',
  },
  {
    id: 'card-app',
    index: '02',
    category: 'Mobile Interface',
    title: 'Native-Grade Mobile Apps',
    subtitle: 'Cross-platform iOS and Android product engineering',
    description:
      'Focused mobile applications engineered for tactile responsiveness, secure authentication, real-time cloud synchronization, and calm visual hierarchy.',
    capabilities: [
      'iOS & Android unified product architecture',
      'Fluid gesture choreography & offline sync',
      'Secure API & payment infrastructure',
    ],
    serviceId: 'app-dev',
    ctaLabel: 'Explore App Development',
    theme: 'charcoal',
  },
  {
    id: 'card-ai',
    index: '03',
    category: 'AI Assistant Panel',
    title: 'Intelligent AI Agents',
    subtitle: 'Conversational interfaces & decision systems grounded in your data',
    description:
      'Purpose-built AI assistants and reasoning workflows integrated cleanly into your website or internal platform—answering domain queries, qualifying leads, and assisting operations.',
    capabilities: [
      'Custom Gemini & LLM API integration',
      'Domain-grounded knowledge retrieval',
      'Structured tool calling & action routing',
    ],
    serviceId: 'ai-solutions',
    ctaLabel: 'Explore AI Agent Services',
    theme: 'obsidian',
  },
  {
    id: 'card-automation',
    index: '04',
    category: 'Automation Workflow',
    title: 'Connected Workflow Pipelines',
    subtitle: 'Automated data routing across APIs, CRMs, and business tools',
    description:
      'Multi-step orchestration systems that eliminate manual handoffs by linking forms, databases, webhooks, and operational dashboards into reliable automated pipelines.',
    capabilities: [
      'Event-driven webhook & REST orchestration',
      'CRM, database & notification pipelines',
      'Error handling & deterministic audit trails',
    ],
    serviceId: 'automation',
    ctaLabel: 'Explore Software Automation',
    theme: 'cream',
  },
  {
    id: 'card-code',
    index: '05',
    category: 'Systems & Code',
    title: 'Full-Stack Engineering',
    subtitle: 'Clean modular TypeScript, Express APIs, and scalable architecture',
    description:
      'Maintainable, strongly typed codebases structured for long-term evolution—connecting frontend interfaces to dependable server routes, authentication, and data persistence.',
    capabilities: [
      'Strict TypeScript end-to-end contracts',
      'REST API & authentication systems',
      'Performance profiling & adaptive rendering',
    ],
    serviceId: 'web-dev',
    ctaLabel: 'Discuss Architecture',
    theme: 'charcoal',
  },
  {
    id: 'card-ui',
    index: '06',
    category: 'Spatial UI Deck',
    title: 'Modular Design Systems',
    subtitle: 'Typography, grid math, and tactile component libraries',
    description:
      'Cohesive component foundations defined by measured spacing, legible contrast, and reusable interaction tokens so digital products stay consistent as they grow.',
    capabilities: [
      'Editorial typography & scale grids',
      'Accessible contrast & keyboard focus flows',
      'Reusable interactive component specs',
    ],
    serviceId: 'web-dev',
    ctaLabel: 'Explore Capabilities',
    theme: 'ivory',
  },
];

export const primaryServicesShowcase = [
  {
    id: 'web-dev',
    number: '01',
    title: 'Web Development',
    visualLabel: 'Floating desktop website & browser interface',
    shortDescription:
      'Bespoke websites and full-stack web applications crafted with modern frameworks, clear typography, responsive grids, and interactive 3D presentation.',
    deliverables: [
      'Custom React, TypeScript & full-stack architecture',
      'Interactive browser & spatial WebGL compositions',
      'Responsive desktop, tablet, and mobile layouts',
      'Technical performance & accessibility optimization',
    ],
    techStack: ['React', 'TypeScript', 'Three.js', 'Node.js', 'Tailwind CSS'],
    startingFrom: 'From ₹20,000',
  },
  {
    id: 'app-dev',
    number: '02',
    title: 'App Development',
    visualLabel: 'Multiple floating smartphone screens',
    shortDescription:
      'Native-quality iOS and Android applications engineered with intuitive gestures, secure accounts, real-time synchronization, and dependable cloud backends.',
    deliverables: [
      'Cross-platform iOS & Android application builds',
      'Authentication, user roles & cloud data sync',
      'Notification pipelines & payment integrations',
      'App Store & Play Store deployment readiness',
    ],
    techStack: ['React Native', 'Flutter', 'TypeScript', 'REST APIs', 'Cloud Auth'],
    startingFrom: 'From ₹60,000',
  },
  {
    id: 'automation',
    number: '03',
    title: 'Software Automation',
    visualLabel: 'Connected workflow nodes & animated data pathways',
    shortDescription:
      'Automated software workflows that connect your tools, synchronize databases, process incoming enquiries, and remove repetitive operational friction.',
    deliverables: [
      'Multi-step API & webhook workflow orchestration',
      'CRM, lead capture & database synchronization',
      'Automated reporting & notification pipelines',
      'Fault-tolerant monitoring & error handling',
    ],
    techStack: ['Node.js', 'Python', 'n8n', 'Webhooks', 'REST APIs'],
    startingFrom: 'From ₹25,000',
  },
  {
    id: 'ai-solutions',
    number: '04',
    title: 'AI Agent Services',
    visualLabel: 'Intelligent AI interface & floating conversational panels',
    shortDescription:
      'Custom AI assistants, conversational agents, and intelligent decision interfaces embedded directly into your digital products and customer workflows.',
    deliverables: [
      'Domain-specific AI assistants & chat interfaces',
      'Gemini & modern LLM API integrations',
      'Structured workflow triggers & smart triage',
      'Server-side key security & response grounding',
    ],
    techStack: ['Gemini API', 'TypeScript', 'AI Agents', 'Prompt Systems', 'Node.js'],
    startingFrom: 'Custom Scope',
  },
] as const;

export const unavailableServicesList = [
  {
    id: '3d-motion',
    title: '3D Motion',
    note: 'Standalone bespoke 3D animation commissions are paused while current engineering capacity is prioritized.',
  },
  {
    id: 'ecommerce',
    title: 'E-commerce',
    note: 'Dedicated multi-vendor and custom storefront packages are currently unavailable.',
  },
  {
    id: 'seo-growth',
    title: 'SEO & Growth',
    note: 'Ongoing search marketing retainers and growth campaigns are not currently open for booking.',
  },
];

export const projectsData: ProjectItem[] = [
  {
    id: 'atelier-web-concept',
    title: 'Architectural Forum Web Concept',
    category: 'Web Development',
    conceptLabel: 'Demo Concept',
    isDemoConcept: true,
    year: '2026',
    client: 'Internal Studio Demo Concept',
    description:
      'A demonstration concept exploring how editorial typography, generous ivory whitespace, and responsive browser geometry can elevate an architectural digital publication.',
    impact:
      'Built to demonstrate layout rhythm, sub-second static rendering, and balanced desktop-to-mobile typography.',
    architectureNotes:
      'Componentized React layout grid, semantic landmarks, responsive type scaling, and compositor-only scroll transitions.',
    tags: ['Demo Concept', 'React', 'TypeScript', 'Editorial Grid'],
    stats: [
      { label: 'Format', value: 'Desktop Browser' },
      { label: 'Type', value: 'Demo Concept' },
      { label: 'Focus', value: 'Web Architecture' },
    ],
    accentColor: '#F15A35',
    image: '/src/assets/images/concept_web_architecture_1797253879875.jpg',
    imageAlt: 'Demo concept of an editorial architectural web interface displayed on a matte charcoal desktop monitor',
    deviceFrame: 'browser',
  },
  {
    id: 'axion-mobile-concept',
    title: 'Axion Telemetry Mobile Concept',
    category: 'App Development',
    conceptLabel: 'Demo Concept',
    isDemoConcept: true,
    year: '2026',
    client: 'Internal Studio Demo Concept',
    description:
      'A mobile interface concept showcasing dark obsidian contrast paired with warm vermilion data curves for crisp readability in daily activity tracking.',
    impact:
      'Illustrates mobile screen hierarchy, thumb-zone ergonomics, and high-contrast tabular numeral presentation.',
    architectureNotes:
      'Designed around modular screen states, smooth spring transitions, and hardware-friendly dark OLED surfaces.',
    tags: ['Demo Concept', 'Mobile UI', 'iOS & Android', 'Data Visualization'],
    stats: [
      { label: 'Format', value: 'Mobile Device' },
      { label: 'Type', value: 'Demo Concept' },
      { label: 'Focus', value: 'Product UX' },
    ],
    accentColor: '#B69A78',
    image: '/src/assets/images/concept_mobile_product_1797253879702.jpg',
    imageAlt: 'Demo concept of a precision brushed titanium smartphone displaying a minimalist activity curve interface',
    deviceFrame: 'mobile',
  },
  {
    id: 'nexus-glass-ai-concept',
    title: 'Layered Intelligence Interface Concept',
    category: 'AI Agent Services',
    conceptLabel: 'Demo Concept',
    isDemoConcept: true,
    year: '2026',
    client: 'Internal Studio Demo Concept',
    description:
      'An exhibition concept demonstrating multi-panel AI reasoning surfaces where structured summaries, operational metrics, and interactive controls sit in clear spatial depth.',
    impact:
      'Demonstrates how complex AI outputs can be presented calmly without visual clutter or confusing jargon.',
    architectureNotes:
      'Multi-pane glass aesthetic, structured JSON-to-UI rendering, and server-side LLM orchestration patterns.',
    tags: ['Demo Concept', 'AI Interface', 'Spatial Layout', 'LLM Systems'],
    stats: [
      { label: 'Format', value: 'Spatial Panels' },
      { label: 'Type', value: 'Demo Concept' },
      { label: 'Focus', value: 'AI Experience' },
    ],
    accentColor: '#F15A35',
    image: '/src/assets/images/concept_ai_interface_1797253885422.jpg',
    imageAlt: 'Demo concept of suspended frosted glass and brushed bronze analytical panels in a gallery environment',
    deviceFrame: 'spatial',
  },
  {
    id: 'modular-flow-concept',
    title: 'Modular Pipeline Automation Concept',
    category: 'Software Automation',
    conceptLabel: 'Demo Concept',
    isDemoConcept: true,
    year: '2026',
    client: 'Internal Studio Demo Concept',
    description:
      'A visual and technical blueprint concept showing how discrete services—capture, routing, and persistence—connect through deterministic data pathways.',
    impact:
      'Highlights clean separation of concerns between trigger nodes, API transformers, and notification dispatchers.',
    architectureNotes:
      'Event-driven Node.js workers, idempotent webhook receivers, and structured JSON state persistence.',
    tags: ['Demo Concept', 'Automation', 'API Pipelines', 'Node.js'],
    stats: [
      { label: 'Format', value: 'Workflow System' },
      { label: 'Type', value: 'Demo Concept' },
      { label: 'Focus', value: 'Orchestration' },
    ],
    accentColor: '#B69A78',
    image: '/src/assets/images/concept_automation_system_1797253883513.jpg',
    imageAlt: 'Demo concept of interconnected charcoal, ivory, and bronze modular hardware blocks linked by orange optical fibers',
    deviceFrame: 'workflow',
  },
];

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    title: 'DISCOVER',
    tagline: 'Understanding Objectives & Constraints',
    description:
      'We begin by clarifying your goals, audience, technical constraints, and existing tools—establishing a clear scope before writing a single line of code.',
    deliverables: ['Scope Brief', 'Technical Audit', 'Feature Priorities'],
  },
  {
    number: '02',
    title: 'STRATEGY',
    tagline: 'Architecture & Technical Direction',
    description:
      'We define the system architecture, data flows, user journeys, and technology stack so every interface decision is backed by a dependable engineering plan.',
    deliverables: ['System Blueprint', 'Information Architecture', 'Milestone Plan'],
  },
  {
    number: '03',
    title: 'DESIGN',
    tagline: 'Editorial Interface & Spatial Motion',
    description:
      'We craft the typography, color hierarchy, interactive prototypes, and 3D visual language—iterating on clarity, responsiveness, and tactile detail.',
    deliverables: ['Visual Direction', 'Component System', 'Interactive Prototype'],
  },
  {
    number: '04',
    title: 'DEVELOPMENT',
    tagline: 'Full-Stack & Interactive Engineering',
    description:
      'We engineer the frontend, 3D WebGL experiences, backend routes, automation workflows, and AI integrations with clean TypeScript and strict performance discipline.',
    deliverables: ['Production Codebase', 'API & AI Integration', 'Cross-Device Testing'],
  },
  {
    number: '05',
    title: 'DELIVERY',
    tagline: 'Verification, Launch & Handover',
    description:
      'We verify accessibility, responsiveness, and runtime performance across desktop and mobile before deploying to production with documentation and post-launch support.',
    deliverables: ['Production Deployment', 'Responsive QA', 'Documentation & Support'],
  },
];

// Preserved legacy export for backwards compatibility if referenced anywhere
export const servicesData: ServiceItem[] = primaryServicesShowcase.map((s) => ({
  id: s.id,
  number: s.number,
  title: s.title.toUpperCase(),
  subtitle: s.visualLabel,
  tagline: s.visualLabel,
  description: s.shortDescription,
  technologies: [...s.techStack],
  features: [...s.deliverables],
  metrics: s.startingFrom,
  ctaText: `Explore ${s.title}`,
}));

export const whyChooseTNS = [
  {
    number: '01',
    title: 'Design & Engineering Together',
    description:
      'Visual craft and full-stack software architecture are developed side by side rather than handed off across disconnected teams.',
  },
  {
    number: '02',
    title: 'Bespoke Interactive Systems',
    description:
      'Interfaces, 3D product showcases, and automation pipelines are built cleanly for your exact product requirements.',
  },
  {
    number: '03',
    title: 'Direct Studio Collaboration',
    description:
      'Communicate directly with founder Mohammad Tameem Imran from initial discovery through production delivery.',
  },
];
