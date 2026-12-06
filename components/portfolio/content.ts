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

export const cases = [
  {
    id: "axxus",
    name: "Axxus",
    art: "axxus",
    field: l("Proptech · Mobile", "Proptech · Móvil"),
    title: l(
      "From finding a home to reserving it.",
      "De explorar un hogar a reservarlo.",
    ),
    intro: l(
      "A real estate app that connects project discovery, a visual apartment selector, and reservation flows in one mobile experience.",
      "Una app inmobiliaria que conecta el descubrimiento de proyectos, un selector visual de apartamentos y el flujo de reserva.",
    ),
    stack: ["React Native", "Expo", "Skia", "AWS"],
    points: [
      l(
        "Built project discovery and project-specific reservation and payment flows. The Skia selector lets users explore units visually before choosing one.",
        "Construí la exploración de proyectos y los flujos de reserva y pago definidos por cada proyecto. Con el selector en Skia, los usuarios pueden recorrer visualmente las unidades antes de elegir.",
      ),
      l(
        "Implemented account recovery and authentication with Cognito and Amplify, REST API integration, push notifications, and local persistence.",
        "Implementé recuperación de cuenta y autenticación con Cognito y Amplify, integración con APIs REST, notificaciones y persistencia local.",
      ),
      l(
        "Used Expo Router to structure the app and validated mobile builds as part of development.",
        "Estructuré la app con Expo Router y validé compilaciones móviles durante el desarrollo.",
      ),
    ],
  },
  {
    id: "sigapp",
    name: "SIGAPP",
    art: "sigapp",
    field: l(
      "Field operations · Modernization",
      "Operación en campo · Modernización",
    ),
    title: l(
      "Fieldwork with intermittent connectivity.",
      "Operación en campo con conectividad intermitente.",
    ),
    intro: l(
      "Migration of an operational app to React Native and Expo, with simpler workflows and support for local data capture and sync.",
      "Migración de una app operativa a React Native y Expo, con flujos más claros y soporte para captura local y sincronización.",
    ),
    stack: ["React Native", "Expo", "SQLite", "NFC"],
    points: [
      l(
        "Contributed to the migration and reorganized operational flows so the app could serve a wider range of employees.",
        "Contribuí a la migración y a reorganizar los flujos operativos para ampliar el alcance de la app a más perfiles de empleados.",
      ),
      l(
        "Worked on safety, planning, and meal workflows, with support for NFC, local persistence, and synchronization.",
        "Trabajé en flujos de seguridad y salud, planeación y alimentación, con soporte para NFC, persistencia local y sincronización.",
      ),
    ],
  },
  {
    id: "rab2b",
    name: "Rab2b",
    art: "rab2b",
    field: l(
      "Web platforms · International team",
      "Plataformas web · Equipo internacional",
    ),
    title: l(
      "A component library built to travel.",
      "Una biblioteca de componentes para distintos sistemas.",
    ),
    intro: l(
      "Migrated legacy UI into reusable Web Components for Vue and Pardot while delivering CMS work for international clients.",
      "Migré interfaces legadas a Web Components reutilizables en Vue y Pardot, y entregué soluciones de CMS para clientes internacionales.",
    ),
    stack: ["Web Components", "HubSpot", "WordPress", "Drupal"],
    points: [
      l(
        "Led the migration to a vanilla JavaScript component library. Built more than 10 custom HubSpot modules, integrated HubDB, and developed custom WordPress and Drupal features.",
        "Lideré la migración a una biblioteca en JavaScript nativo. Construí más de 10 módulos de HubSpot, integré HubDB y desarrollé soluciones para WordPress y Drupal.",
      ),
      l(
        "Delivered at least 10 published landing pages across four clients. Introduced a Figma MCP and Claude Code workflow to standardize design-to-code tasks.",
        "Entregué al menos 10 páginas publicadas para cuatro clientes. Implementé un flujo con Figma MCP y Claude Code para estandarizar el paso de diseño a código.",
      ),
    ],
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
      "Real estate discovery, booking and payments, Skia selector, Cognito authentication, REST APIs and notifications.",
      "Exploración inmobiliaria, reserva y pagos, selector con Skia, autenticación con Cognito, APIs REST y notificaciones.",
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
    name: l("Product frontend", "Frontend de producto"),
    detail:
      "React · Next.js · TypeScript · Vue · Web Components · Tailwind CSS · SSR",
  },
  {
    name: l("Mobile & integrations", "Móvil e integraciones"),
    detail:
      "React Native · Expo · Skia · Cognito · Amplify · Firebase · SQLite · REST",
  },
  {
    name: l("Delivery & AI workflows", "Entrega y flujos con IA"),
    detail: "Figma MCP · Codex · Claude Code · Jira · Git · Jest · Playwright",
  },
  {
    name: l("Content platforms", "Plataformas de contenido"),
    detail: "HubSpot · HubDB · WordPress · Drupal · Pardot · SCORM",
  },
] as const;

export const copy = {
  en: {
    nav: ["Work", "Experience", "About"],
    skip: "Skip to content",
    contact: "Get in touch",
    brand: "Portfolio home",
    availability: "Open to remote roles",
    role: "Product engineer · Frontend & mobile",
    hero: ["My career in", "three worlds."],
    nameLead: "I’m Juan Daniel Castañeda Puello.",
    intro:
      "I turn complex workflows into web and mobile products people can use, from interactive property search to software for field teams.",
    viewWork: "Explore my work",
    cv: "Download CV",
    location: "Bogotá, Colombia · UTC−5",
    workLabel: "Selected work",
    workTitle: "Software in action.",
    workIntro:
      "How I handled product decisions, interface architecture, and integrations across real estate, field operations, and web platforms.",
    readCase: "Read case study",
    contribution: "My contribution",
    archiveLabel: "More projects",
    archiveTitle: "Across web, mobile & immersive.",
    experienceLabel: "Career",
    experienceTitle: "Experience.",
    experienceIntro:
      "From interactive learning and XR to remote collaboration and product engineering.",
    aboutLabel: "About me",
    aboutTitle: "Engineer by training. Builder by practice.",
    about:
      "I’m a multimedia engineer with 4+ years of professional experience. I bring interface design, software architecture and integrations together, and use AI-assisted workflows for design-to-code, implementation and review.",
    degree: "Multimedia Engineering · Universidad Militar Nueva Granada, 2023",
    languages:
      "Native Spanish · Technical English and experience collaborating with international teams",
    creative: "Creative portfolio",
    contactLabel: "Remote opportunities",
    contactTitle: "Let’s build something people will use.",
    contactBody:
      "I’m exploring remote Product Engineer, Frontend Engineer, and React Native roles.",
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
    availability: "Disponible para trabajo remoto",
    role: "Ingeniería de producto · Frontend y móvil",
    hero: ["Mi recorrido en", "tres mundos."],
    nameLead: "Soy Juan Daniel Castañeda Puello.",
    intro:
      "Convierto flujos complejos en productos web y móviles fáciles de usar, desde la búsqueda interactiva de vivienda hasta software para equipos en campo.",
    viewWork: "Explorar proyectos",
    cv: "Descargar CV",
    location: "Bogotá, Colombia · UTC−5",
    workLabel: "Proyectos destacados",
    workTitle: "Software en acción.",
    workIntro:
      "Decisiones de producto, arquitectura de interfaces e integraciones en proyectos inmobiliarios, de operación en campo y plataformas web.",
    readCase: "Leer caso de estudio",
    contribution: "Mi aporte",
    archiveLabel: "Más proyectos",
    archiveTitle: "Web, móvil y experiencias inmersivas.",
    experienceLabel: "Trayectoria",
    experienceTitle: "Experiencia.",
    experienceIntro:
      "Desde el aprendizaje interactivo y la realidad extendida hasta la colaboración remota y la ingeniería de producto.",
    aboutLabel: "Sobre mí",
    aboutTitle: "Ingeniero multimedia, enfocado en producto.",
    about:
      "Soy ingeniero multimedia con más de cuatro años de experiencia profesional. Conecto diseño de interfaces, arquitectura e integraciones. Uso IA para llevar diseños a código, implementar y revisar cambios.",
    degree:
      "Ingeniería en Multimedia · Universidad Militar Nueva Granada, 2023",
    languages:
      "Español nativo · Inglés técnico y experiencia colaborando con equipos internacionales",
    creative: "Portafolio creativo",
    contactLabel: "Oportunidades remotas",
    contactTitle: "Construyamos algo que la gente use.",
    contactBody:
      "Busco oportunidades remotas en ingeniería de producto, frontend o React Native.",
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
