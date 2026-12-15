export type PortfolioLocale = "en" | "es";
type Localized = Record<PortfolioLocale, string>;
const l = (en: string, es: string): Localized => ({ en, es });

export const profile = {
  name: "Juan Daniel Castañeda Puello",
  email: process.env.NEXT_PUBLIC_PERSONAL_EMAIL || "juancast9808@gmail.com",
  linkedIn: "https://www.linkedin.com/in/juandcpuello/",
  github: "https://github.com/DPuello",
  url: "https://frontend-portfolio-weld.vercel.app",
};

export const appStoreLinks = {
  axxus: "https://apps.apple.com/co/app/axxus/id6804833763",
  obra: "https://apps.apple.com/us/app/axxus-obra/id6832607489",
};

export const cases = [
  {
    id: "axxus",
    name: "Axxus Urban Intelligence",
    appStore: appStoreLinks.axxus,
    art: "axxus",
    field: l("Proptech · 0-to-1 Mobile", "Proptech · Móvil 0-a-1"),
    title: l(
      "From finding a home to reserving it.",
      "De explorar un hogar a reservarlo.",
    ),
    intro: l(
      "Owned end-to-end mobile architecture for a real estate platform—pairing a custom React Native Skia unit selector with Cognito auth and booking flows.",
      "Lideré la arquitectura móvil de punta a punta para una plataforma inmobiliaria—combinando un selector visual en Skia con autenticación Cognito y flujo de reserva.",
    ),
    stack: ["React Native", "Expo Router", "Skia", "AWS Cognito", "Firebase"],
    points: [
      l(
        "Architected project discovery, dynamic floorplan exploration in React Native Skia, and project-specific reservation and payment journeys from scratch.",
        "Arquitecté desde cero la exploración de proyectos, el selector interactivo de unidades en React Native Skia y los flujos de reserva y pago por proyecto.",
      ),
      l(
        "Integrated Amazon Cognito and AWS Amplify for authentication and account recovery, REST APIs, push notifications, and persistent local state.",
        "Integré Amazon Cognito y AWS Amplify para autenticación y recuperación de cuenta, APIs REST, notificaciones push y persistencia local.",
      ),
      l(
        "Develop features for production and manage iOS and Android releases through App Store Connect and Google Play Console.",
        "Desarrollo funcionalidades para producción y gestiono los lanzamientos de iOS y Android en App Store Connect y Google Play Console.",
      ),
    ],
  },
  {
    id: "axxus-obra",
    name: "Axxus Obra",
    art: "obra",
    appStore: appStoreLinks.obra,
    field: l("Construction · Mobile releases", "Construcción · Publicación móvil"),
    title: l("Safety forms that work offline.", "Formularios de seguridad sin conexión."),
    intro: l(
      "A mobile tool for construction crews to complete safety forms, attach photo and video evidence, and sync submissions when connectivity returns.",
      "Herramienta para que los equipos de obra diligencien formatos de SST, adjunten evidencias en foto y video y sincronicen los envíos al recuperar señal.",
    ),
    stack: ["iOS", "Android", "App Store Connect", "Google Play Console"],
    points: [
      l(
        "Develop features for production and manage mobile app publishing and deployments.",
        "Desarrollo funcionalidades para producción y gestiono la publicación y los despliegues móviles.",
      ),
    ],
  },
  {
    id: "sigapp",
    name: "GTC App · SIGAPP",
    art: "sigapp",
    field: l(
      "Field operations · Offline-first",
      "Operación en campo · Offline-first",
    ),
    title: l(
      "Fieldwork with intermittent connectivity.",
      "Operación en campo sin depender de red.",
    ),
    intro: l(
      "Modernizing a legacy enterprise app to React Native + Expo with encrypted SQLite, NFC capture, and resilient sync for the entire workforce.",
      "Modernización de una app empresarial legada a React Native + Expo con SQLite cifrado, lectura NFC y sincronización resiliente para toda la empresa.",
    ),
    stack: ["React Native", "Expo", "SQLite", "NFC", "TypeScript"],
    points: [
      l(
        "Redesigned operational flows to expand adoption from team leaders only to every employee across field and administrative roles.",
        "Reorganizamos flujos operativos para ampliar el alcance del producto de solo líderes a todos los colaboradores en campo y administración.",
      ),
      l(
        "Built occupational safety, machinery planning, and meal-delivery modules backed by encrypted local SQLite storage, NFC tags, and deterministic sync.",
        "Desarrollé módulos de SST, planeación de maquinaria y alimentación respaldados por almacenamiento local cifrado en SQLite, NFC y sincronización.",
      ),
    ],
  },
  {
    id: "rab2b",
    name: "Rab2b",
    art: "rab2b",
    field: l(
      "Web architecture · AI workflows",
      "Arquitectura web · Flujos con IA",
    ),
    title: l(
      "A component library built to travel.",
      "Una biblioteca de componentes multi-plataforma.",
    ),
    intro: l(
      "Led migration from legacy UI to portable Web Components across Vue and Pardot while introducing Figma MCP + Claude Code workflows for a remote US/international team.",
      "Lideré la migración a Web Components portables entre Vue y Pardot e implementé flujos Figma MCP + Claude Code colaborando en inglés con equipo internacional.",
    ),
    stack: [
      "Web Components",
      "Figma MCP",
      "Claude Code",
      "HubSpot",
      "WordPress",
    ],
    points: [
      l(
        "Architected a framework-agnostic vanilla JS component library, built 10+ custom HubSpot/HubDB modules, and shipped 10+ live pages across four clients.",
        "Arquitecté una librería agnóstica en JS nativo, construí más de 10 módulos en HubSpot/HubDB y publiqué más de 10 páginas para cuatro clientes.",
      ),
      l(
        "Standardized AI-assisted design-to-code delivery with Figma MCP and Claude Code, cutting handoff friction while collaborating daily in English.",
        "Estandaricé la entrega diseño-a-código asistida por IA con Figma MCP y Claude Code, acelerando la entrega en colaboración diaria en inglés.",
      ),
    ],
  },
  {
    id: "cintia",
    name: "CintIA",
    art: "cintia",
    field: l(
      "AI Product · Conversational UI",
      "Producto IA · Interfaz Conversacional",
    ),
    title: l(
      "Human-first conversational UI for AI support.",
      "Interfaz conversacional para soporte impulsado por IA.",
    ),
    intro: l(
      "Designed and built the frontend experience for an AI-powered customer support assistant—focused on guided intent routing, in-chat search, and answer quality feedback.",
      "Diseñé y construí el frontend de un asistente de soporte con IA—enfocado en enrutamiento guiado por temas, búsqueda en historial y evaluación de respuestas.",
    ),
    stack: ["React", "Next.js", "TypeScript", "Conversational UX", "REST APIs"],
    points: [
      l(
        "Built topic-guided conversation starters, access-control gates, real-time message states, and helpfulness rating loops to improve AI response quality.",
        "Implementé selectores guiados de intención, control de acceso por plataforma, estados de lectura y métricas de utilidad por respuesta.",
      ),
      l(
        "Added highlighted full-text conversation search with live match counters so users locate past AI answers in seconds.",
        "Desarrollé búsqueda en conversaciones pasadas con resaltado y conteo de coincidencias en tiempo real.",
      ),
    ],
  },
] as const;

export const impactSignals = [
  {
    value: l("2 apps", "2 apps"),
    label: l("Published for iOS and Android", "Publicadas para iOS y Android"),
  },
  {
    value: l("4+ yrs", "+4 años"),
    label: l(
      "Shipping production web, mobile & XR",
      "Producción en web, móvil y XR",
    ),
  },
  {
    value: l("Store releases", "Lanzamientos"),
    label: l(
      "App Store Connect · Google Play Console",
      "App Store Connect · Google Play Console",
    ),
  },
  {
    value: l("English B1", "Inglés B1"),
    label: l(
      "Remote US/global team experience",
      "Experiencia remota internacional",
    ),
  },
] as const;

export const archive = [
  {
    name: "Evoluxion",
    image: "evoluxion",
    type: l("Web + mobile", "Web + móvil"),
    detail: l(
      "Role-based courses, SCORM lessons, study dashboards, progress, badges and calendars.",
      "Cursos por rol, lecciones SCORM, paneles de estudio, progreso, medallas y calendarios.",
    ),
  },
  {
    name: "CintIA",
    image: "cintia",
    type: l("Conversational UI", "Interfaz conversacional"),
    detail: l(
      "Frontend for an AI-powered support chat, with topic selection, conversation search and feedback.",
      "Frontend de un chat de soporte con IA, con selección de temas, búsqueda y valoración de respuestas.",
    ),
  },
  {
    name: "Uxplora",
    image: "uxplora",
    type: l("Learning platform", "Plataforma educativa"),
    detail: l(
      "Progressive learning plans, a filtered course marketplace, and Figma-to-web implementation.",
      "Planes de estudio progresivos, catálogo con filtros e implementación web a partir de Figma.",
    ),
  },
  {
    name: "Super Chachos del Motor",
    image: "super-chachos",
    type: l("Learning platform", "Plataforma educativa"),
    detail: l(
      "Course catalog, progress views, account flows, and SCORM navigation for automotive training.",
      "Catálogo, progreso, flujos de cuenta y navegación SCORM para formación automotriz.",
    ),
  },
  {
    name: "Emprendedores Bavaria",
    image: "bavaria",
    type: l("Mobile learning", "Aprendizaje móvil"),
    detail: l(
      "Course prerequisites, achievement badges, and dashboards showing time spent and completion.",
      "Prerrequisitos, medallas y paneles móviles de tiempo y avance.",
    ),
  },
  {
    name: "Polar",
    type: l("React Native + WebViews", "React Native + WebViews"),
    detail: l(
      "Questionnaires and bidirectional communication between embedded content and the native application.",
      "Cuestionarios y comunicación bidireccional entre contenido embebido y la aplicación nativa.",
    ),
  },
  {
    name: "Universidad de La Sabana",
    type: l("Immersive experiences", "Experiencias inmersivas"),
    detail: l(
      "Quest 2 virtual reality and a location-triggered augmented reality app built with ARDK.",
      "Realidad virtual en Quest 2 y una app de realidad aumentada con ARDK activada en zonas del campus.",
    ),
  },
] as const;

export const career = [
  {
    company: "Axxus",
    period: l("May 2026 — Present", "May 2026 — Actualidad"),
    role: l("Mobile Developer", "Desarrollador móvil"),
    summary: l(
      "Develop production features and manage iOS and Android releases for Axxus Urban Intelligence and Axxus Obra. Build real estate discovery, unit selection with Skia, booking and payments.",
      "Desarrollo funcionalidades para producción y gestiono lanzamientos de iOS y Android para Axxus Urban Intelligence y Axxus Obra. Construyo flujos de exploración, selección con Skia, reserva y pagos.",
    ),
  },
  {
    company: "Rab2b",
    period: l("Jun 2025 — Feb 2026 · Remote", "Jun 2025 — Feb 2026 · Remoto"),
    role: l("Front-End Developer", "Desarrollador frontend"),
    summary: l(
      "Component library migration, CMS integrations and published client work. Collaborated in English with international teams.",
      "Migración de componentes, integraciones CMS y proyectos publicados. Colaboré en inglés con equipos internacionales.",
    ),
  },
  {
    company: "egroup Colombia",
    period: l("Sep 2023 — Jun 2025", "Sep 2023 — Jun 2025"),
    role: l("Front-End Developer", "Desarrollador frontend"),
    summary: l(
      "Built at least five custom e-learning solutions with student and admin views. Built mobile features with React Native and Expo for Polar, Evoluxion, and learning products. Fixed pre-release issues and validated builds on iOS and Android.",
      "Construí al menos cinco soluciones educativas a medida con vistas de estudiantes y administradores. Desarrollé funcionalidades con React Native y Expo para Polar, Evoluxion y productos educativos. Corregí incidencias previas a publicación y validé versiones en iOS y Android.",
    ),
  },
  {
    company: "egroup Colombia",
    period: l("Aug 2021 — Sep 2023", "Ago 2021 — Sep 2023"),
    role: l(
      "Junior Instructional Designer / Developer",
      "Diseñador instruccional junior / Programador",
    ),
    summary: l(
      "Built Quest 2 VR experiences and an ARDK campus app. Programmed advanced JavaScript interactions for Articulate Storyline courses.",
      "Desarrollé experiencias de VR en Quest 2 y una app universitaria con ARDK. Programé interacciones avanzadas en JavaScript para cursos en Articulate Storyline.",
    ),
  },
] as const;

export const capabilities = [
  {
    name: l("AI-augmented engineering", "Ingeniería asistida por IA"),
    detail:
      "Figma MCP · Claude Code · Codex · OpenCode · Conversational UI · Design-to-Code",
  },
  {
    name: l("Product frontend & backend", "Frontend de producto y backend"),
    detail:
      "React · Next.js (App Router/SSR) · TypeScript · GraphQL · Zustand · React Query · Web Components · Vue · Tailwind · Node.js · MongoDB · Python/Flask",
  },
  {
    name: l("Mobile, cloud & XR", "Móvil, cloud y XR"),
    detail:
      "React Native · Expo Router · Skia · SecureStore · AWS Cognito · Amplify · Firebase · Encrypted SQLite · NFC · Unity · REST",
  },
  {
    name: l("Quality & content systems", "Calidad y plataformas"),
    detail:
      "Jest · Playwright · Git Flow · Jira · HubSpot · HubDB · WordPress · Drupal · SCORM",
  },
] as const;

export const copy = {
  en: {
    nav: ["Work", "Experience", "About"],
    skip: "Skip to content",
    contact: "Get in touch",
    brand: "Portfolio home",
    availability: "Bogotá · Remote opportunities",
    role: "React Native Engineer · Mobile & Frontend",
    hero: ["Mobile apps", "in production."],
    nameLead: "I’m Juan Daniel Castañeda Puello.",
    intro:
      "I build features with React Native and Expo and ship them on iOS and Android. I manage releases in App Store Connect and Google Play Console and build web products with React, Next.js and TypeScript.",
    viewWork: "Explore my work",
    cv: "Download CV",
    location: "Bogotá, Colombia · UTC−5",
    workLabel: "Selected work",
    workTitle: "Software in action.",
    workIntro:
      "Product ownership, interface architecture, AI workflows, and real-world integrations across proptech, field operations, and international web platforms.",
    readCase: "Read case study",
    contribution: "My contribution",
    archiveLabel: "More projects",
    archiveTitle: "Across web, mobile & immersive.",
    experienceLabel: "Career",
    experienceTitle: "Experience.",
    experienceIntro:
      "From interactive learning and XR to remote international collaboration, AI-accelerated delivery, and 0-to-1 product engineering.",
    aboutLabel: "About me",
    aboutTitle: "Engineer by training. Product builder in the AI era.",
    about:
      "I’m a Multimedia Engineer with 4+ years of production experience across React, Next.js, and React Native, backed by Node.js/MongoDB and Python/Flask foundations. Beyond writing components, I design product architecture, integrate cloud/offline systems, and leverage AI tooling (Figma MCP, Claude Code, Codex) to ship higher-quality software faster.",
    degree:
      "B.S. in Multimedia Engineering · Universidad Militar Nueva Granada (2023) · Backend: Uniandes (Python/Flask) & Node.js/MongoDB",
    languages:
      "Native Spanish · Intermediate English (B1)",
    creative: "Creative portfolio",
    contactLabel: "Remote opportunities",
    contactTitle: "Let’s build high-leverage products.",
    contactBody:
      "Available for remote Product Engineer, Senior/Mid Frontend Engineer, React Native Mobile Engineer, and AI Interface Engineer roles.",
    email: "Email me",
    footer: "Designed and built by Juan Daniel Castañeda Puello",
    back: "Back to top",
    axxusAlt: [
      "Axxus residential building discovery view",
      "Apartment floor plan and unit selection in Axxus",
      "Axxus real estate project overview",
    ],
  },
  es: {
    nav: ["Proyectos", "Experiencia", "Sobre mí"],
    skip: "Ir al contenido",
    contact: "Hablemos",
    brand: "Inicio del portafolio",
    availability: "Bogotá · Oportunidades remotas",
    role: "Desarrollador React Native · Móvil y Frontend",
    hero: ["Apps móviles", "en producción."],
    nameLead: "Soy Juan Daniel Castañeda Puello.",
    intro:
      "Desarrollo funcionalidades con React Native y Expo y las llevo a producción en iOS y Android. Gestiono lanzamientos en App Store Connect y Google Play Console y construyo productos web con React, Next.js y TypeScript.",
    viewWork: "Explorar proyectos",
    cv: "Descargar CV",
    location: "Bogotá, Colombia · UTC−5",
    workLabel: "Proyectos destacados",
    workTitle: "Software en acción.",
    workIntro:
      "Decisiones de producto, arquitectura de interfaces, flujos con IA e integraciones reales en proptech, operación en campo y plataformas internacionales.",
    readCase: "Leer caso de estudio",
    contribution: "Mi aporte",
    archiveLabel: "Más proyectos",
    archiveTitle: "Web, móvil y experiencias inmersivas.",
    experienceLabel: "Trayectoria",
    experienceTitle: "Experiencia.",
    experienceIntro:
      "Desde aprendizaje interactivo y XR hasta trabajo remoto internacional, entrega acelerada con IA e ingeniería de producto 0-a-1.",
    aboutLabel: "Sobre mí",
    aboutTitle: "Ingeniero multimedia. Constructor de producto en la era IA.",
    about:
      "Soy Ingeniero en Multimedia con más de 4 años de experiencia en producción con React, Next.js y React Native, complementado con bases backend en Node.js/MongoDB y Python/Flask. Más allá de maquetar pantallas, diseño arquitectura de producto, integro sistemas cloud/offline y uso flujos de IA (Figma MCP, Claude Code, Codex) para entregar software con mayor velocidad y criterio.",
    degree:
      "Ingeniería en Multimedia · Universidad Militar Nueva Granada (2023) · Backend: Uniandes (Python/Flask) y Node.js/MongoDB",
    languages:
      "Español nativo · Inglés intermedio (B1)",
    creative: "Portafolio creativo",
    contactLabel: "Oportunidades remotas",
    contactTitle: "Construyamos productos de alto impacto.",
    contactBody:
      "Disponible para roles remotos como Product Engineer, Frontend Engineer, React Native Engineer o AI Interface Engineer.",
    email: "Escríbeme",
    footer: "Diseñado y desarrollado por Juan Daniel Castañeda Puello",
    back: "Volver arriba",
    axxusAlt: [
      "Vista de exploración de un edificio residencial en Axxus",
      "Plano y selección de apartamento en Axxus",
      "Vista general de un proyecto inmobiliario en Axxus",
    ],
  },
};
