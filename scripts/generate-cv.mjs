import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Link,
  Svg,
  Rect,
  Circle,
  Font,
  renderToBuffer,
} from "@react-pdf/renderer";

Font.registerHyphenationCallback((word) => [word]);

const e = React.createElement;

const PALETTE = {
  obsidian: "#121820",
  slatePanel: "#1B2330",
  amber: "#F59E0B",
  amberSoft: "#FFD197",
  amberBg: "#FFFBEB",
  amberBorder: "#FDE68A",
  mint: "#10B981",
  mintBright: "#A1ECCD",
  mintBg: "#ECFDF5",
  mintBorder: "#A7F3D0",
  indigo: "#4F46E5",
  indigoBg: "#EEF2FF",
  indigoBorder: "#C7D2FE",
  ink: "#0F172A",
  body: "#334155",
  muted: "#64748B",
  lightBg: "#F8FAFC",
  border: "#E2E8F0",
  white: "#FFFFFF",
};

const COPY = {
  en: {
    role: "AI-AUGMENTED PRODUCT ENGINEER  ·  WEB & MOBILE",
    location: "Bogotá, Colombia (UTC-5)",
    phone: "+57 302 230 0782",
    email: "juancast9808@gmail.com",
    linkedinLabel: "linkedin.com/in/juandcpuello",
    linkedinUrl: "https://www.linkedin.com/in/juandcpuello/",
    githubLabel: "github.com/DPuello",
    githubUrl: "https://github.com/DPuello",
    portfolioLabel: "frontend-portfolio-weld.vercel.app",
    portfolioUrl: "https://frontend-portfolio-weld.vercel.app",
    remoteBadge: "REMOTE · USD / LATAM",
    metrics: [
      { value: "4+ YRS", label: "Web, Mobile & XR Shipping", tone: "amber" },
      { value: "10+ APPS", label: "Proptech, EdTech & Client Launches", tone: "mint" },
      { value: "AI-NATIVE", label: "Figma MCP · Claude Code · AI UIs", tone: "indigo" },
      { value: "EN / ES", label: "International Remote Collaboration", tone: "slate" },
    ],
    sections: {
      profile: "EXECUTIVE PROFILE",
      experience: "PROFESSIONAL EXPERIENCE",
      projects: "SIGNATURE AI & PRODUCT WORK",
      skills: "CORE CAPABILITIES",
      edge: "AI-ERA ADVANTAGE",
      education: "EDUCATION & LANGUAGES",
    },
    profileText:
      "Multimedia Engineer with 4+ years building end-to-end web and mobile products in React, Next.js, React Native, and TypeScript. I bridge product design, scalable architecture, cloud/offline engineering, and AI-assisted delivery workflows (Figma MCP, Claude Code) to ship high-leverage software for remote international teams.",
    experience: [
      {
        role: "Mobile Developer (0-to-1 Product)",
        company: "Axxus",
        period: "May 2026 – Present",
        mode: "Hybrid · Proptech",
        bullets: [
          "Architected a greenfield real-estate app from scratch: project discovery, interactive React Native Skia floorplan unit selector, and booking/payment flows.",
          "Integrated Amazon Cognito & AWS Amplify authentication, REST APIs, Firebase push notifications, and modular Expo Router navigation.",
        ],
      },
      {
        role: "Front-End Developer",
        company: "Rab2b",
        period: "Jun 2025 – Feb 2026",
        mode: "Remote · International",
        bullets: [
          "Led migration from legacy UI to a framework-agnostic vanilla JS Web Components library running across Vue and Pardot.",
          "Built 10+ custom HubSpot/HubDB modules and shipped 10+ live pages across 4 clients, collaborating daily in English.",
          "Standardized AI-assisted design-to-code delivery using Figma MCP and Claude Code to accelerate engineering handoff.",
        ],
      },
      {
        role: "Front-End & Mobile Developer",
        company: "egroup Colombia",
        period: "Sep 2023 – Jun 2025",
        mode: "Bogotá · Web & Mobile",
        bullets: [
          "Engineered 5+ custom Next.js/React e-learning platforms (App Router, SSR, Server Components, SCORM) with student & admin dashboards.",
          "Built React Native + Expo features for Polar, Evoluxion, and Emprendedores Bavaria; validated iOS & Android store releases.",
        ],
      },
      {
        role: "Jr. Instructional Designer / Developer",
        company: "egroup Colombia",
        period: "Aug 2021 – Sep 2023",
        mode: "XR & Interactive",
        bullets: [
          "Developed Meta Quest 2 VR training experiences, a location-triggered ARDK campus AR app, and advanced interactive JS modules.",
        ],
      },
    ],
    projects: [
      {
        name: "SIGAPP · GTC Ingeniería",
        tag: "Offline-first · 2026–Present",
        desc: "Migrating a legacy enterprise field-ops app to React Native + Expo with encrypted SQLite, NFC capture, and resilient sync—expanding access from leaders-only to the entire workforce.",
      },
      {
        name: "CintIA · AI Support Assistant",
        tag: "Conversational UI",
        desc: "Frontend architecture for an AI customer support platform featuring intent topic routing, live highlighted chat search, platform access gates, and answer-quality rating loops.",
      },
      {
        name: "Polar · Mobile Learning",
        tag: "Native Bridge",
        desc: "React Native + Expo questionnaire engine with bidirectional communication between native screens and embedded WebViews.",
      },
    ],
    skillGroups: [
      {
        title: "AI & Delivery Workflows",
        tone: "indigo",
        items: ["Figma MCP", "Claude Code", "Codex", "OpenCode", "Conversational UI", "Design-to-Code"],
      },
      {
        title: "Web & Full-Stack",
        tone: "amber",
        items: ["React", "Next.js (SSR)", "TypeScript", "GraphQL", "Zustand", "React Query", "Web Components", "Vue", "Tailwind", "Node.js", "MongoDB", "Python/Flask"],
      },
      {
        title: "Mobile, Cloud, XR & QA",
        tone: "mint",
        items: ["React Native", "Expo Router", "Skia", "SecureStore", "AWS Cognito", "Amplify", "Firebase", "SQLite", "NFC", "Unity", "Jest", "Playwright"],
      },
    ],
    edgeItems: [
      { title: "0-to-1 Ownership", text: "From UX/Skia assets to auth, REST/SQLite sync & production release." },
      { title: "AI-Native Velocity", text: "Production Figma MCP + Claude Code workflows & AI chat interfaces." },
      { title: "Multimedia Craft", text: "B.S. Multimedia + 3D/Motion eye applied to crisp, high-trust UI." },
    ],
    education: [
      { title: "B.S. in Multimedia Engineering", meta: "Universidad Militar Nueva Granada · 2023" },
      { title: "Backend with Python & Flask", meta: "Universidad de los Andes / Colsubsidio · 2024" },
      { title: "Node.js & MongoDB Track", meta: "Complementary Backend Training · 2024–2026" },
    ],
    languages: "Spanish (Native) · English (Technical docs, meetings & daily remote collaboration)",
    footer: "Live 3D Interactive Portfolio & Case Studies: frontend-portfolio-weld.vercel.app",
  },
  es: {
    role: "INGENIERO DE PRODUCTO EN LA ERA IA  ·  WEB Y MÓVIL",
    location: "Bogotá, Colombia (UTC-5)",
    phone: "+57 302 230 0782",
    email: "juancast9808@gmail.com",
    linkedinLabel: "linkedin.com/in/juandcpuello",
    linkedinUrl: "https://www.linkedin.com/in/juandcpuello/",
    githubLabel: "github.com/DPuello",
    githubUrl: "https://github.com/DPuello",
    portfolioLabel: "frontend-portfolio-weld.vercel.app/es",
    portfolioUrl: "https://frontend-portfolio-weld.vercel.app/es",
    remoteBadge: "REMOTO · USD / LATAM",
    metrics: [
      { value: "+4 AÑOS", label: "Producción Web, Móvil y XR", tone: "amber" },
      { value: "+10 APPS", label: "Lanzamientos Proptech y EdTech", tone: "mint" },
      { value: "IA APLICADA", label: "Figma MCP · Claude Code · UIs IA", tone: "indigo" },
      { value: "ES / EN", label: "Equipos Remotos Internacionales", tone: "slate" },
    ],
    sections: {
      profile: "PERFIL EJECUTIVO",
      experience: "EXPERIENCIA PROFESIONAL",
      projects: "PROYECTOS DE ALTO IMPACTO E IA",
      skills: "CAPACIDADES TÉCNICAS",
      edge: "VENTAJA EN LA ERA IA",
      education: "EDUCACIÓN E IDIOMAS",
    },
    profileText:
      "Ingeniero en Multimedia con más de 4 años construyendo productos web y móviles de punta a punta en React, Next.js, React Native y TypeScript. Conecto diseño de producto, arquitectura escalable, integraciones cloud/offline y flujos asistidos por IA (Figma MCP, Claude Code) para entregar software de alto impacto en equipos remotos.",
    experience: [
      {
        role: "Desarrollador Móvil (Producto 0-a-1)",
        company: "Axxus",
        period: "May 2026 – Actualidad",
        mode: "Híbrido · Proptech",
        bullets: [
          "Arquitecté desde cero una app inmobiliaria: descubrimiento de proyectos, selector interactivo de unidades en React Native Skia y flujos de reserva/pago.",
          "Integré autenticación con Amazon Cognito y AWS Amplify, APIs REST, notificaciones Firebase y navegación modular con Expo Router.",
        ],
      },
      {
        role: "Desarrollador Front-End",
        company: "Rab2b",
        period: "Jun 2025 – Feb 2026",
        mode: "Remoto · Internacional",
        bullets: [
          "Lideré la migración de UI legada a una librería portable de Web Components en JS nativo compatible con Vue y Pardot.",
          "Construí +10 módulos HubSpot/HubDB y publiqué +10 páginas para 4 clientes internacionales, colaborando diariamente en inglés.",
          "Estandaricé la entrega diseño-a-código asistida por IA con Figma MCP y Claude Code, reduciendo fricción entre diseño e ingeniería.",
        ],
      },
      {
        role: "Desarrollador Front-End y Móvil",
        company: "egroup Colombia",
        period: "Sep 2023 – Jun 2025",
        mode: "Bogotá · Web y Móvil",
        bullets: [
          "Desarrollé +5 plataformas educativas a medida en Next.js/React (App Router, SSR, Server Components, SCORM) para estudiantes y administradores.",
          "Implementé apps móviles en React Native + Expo (Polar, Evoluxion, Emprendedores Bavaria) y validé releases en iOS y Android.",
        ],
      },
      {
        role: "Diseñador Instruccional Jr. / Programador",
        company: "egroup Colombia",
        period: "Ago 2021 – Sep 2023",
        mode: "XR e Interactivo",
        bullets: [
          "Construí experiencias VR en Meta Quest 2, una app AR con ARDK activada por geolocalización en campus y lógica JS avanzada.",
        ],
      },
    ],
    projects: [
      {
        name: "SIGAPP · GTC Ingeniería",
        tag: "Offline-first · 2026–Hoy",
        desc: "Migración de app operativa legada a React Native + Expo con SQLite cifrado, lectura NFC y sincronización resiliente—ampliando su uso a toda la empresa.",
      },
      {
        name: "CintIA · Asistente de Soporte IA",
        tag: "UI Conversacional",
        desc: "Arquitectura frontend de chat con IA: enrutamiento guiado por temas, búsqueda en historial con conteo de coincidencias y evaluación de utilidad.",
      },
      {
        name: "Polar · Aprendizaje Móvil",
        tag: "Puente Nativo",
        desc: "Cuestionarios en React Native + Expo con comunicación bidireccional entre la app nativa y contenido WebView embebido.",
      },
    ],
    skillGroups: [
      {
        title: "IA y Flujos de Entrega",
        tone: "indigo",
        items: ["Figma MCP", "Claude Code", "Codex", "OpenCode", "UI Conversacional", "Design-to-Code"],
      },
      {
        title: "Web y Full-Stack",
        tone: "amber",
        items: ["React", "Next.js (SSR)", "TypeScript", "GraphQL", "Zustand", "React Query", "Web Components", "Vue", "Tailwind", "Node.js", "MongoDB", "Python/Flask"],
      },
      {
        title: "Móvil, Cloud, XR y QA",
        tone: "mint",
        items: ["React Native", "Expo Router", "Skia", "SecureStore", "AWS Cognito", "Amplify", "Firebase", "SQLite", "NFC", "Unity", "Jest", "Playwright"],
      },
    ],
    edgeItems: [
      { title: "Propiedad 0-a-1", text: "Desde UI/Skia hasta auth Cognito, sync SQLite y publicación." },
      { title: "Velocidad con IA", text: "Flujos reales con Figma MCP + Claude Code e interfaces para IA." },
      { title: "Criterio Visual", text: "Ing. Multimedia + 3D/Motion aplicado a interfaces de alto nivel." },
    ],
    education: [
      { title: "Ingeniería en Multimedia", meta: "Universidad Militar Nueva Granada · 2023" },
      { title: "Backend con Python y Flask", meta: "Universidad de los Andes / Colsubsidio · 2024" },
      { title: "Formación Node.js y MongoDB", meta: "Desarrollo Backend Complementario · 2024–2026" },
    ],
    languages: "Español (Nativo) · Inglés (Técnico en documentación, reuniones y trabajo remoto)",
    footer: "Portafolio interactivo 3D y casos de estudio: frontend-portfolio-weld.vercel.app/es",
  },
};

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    backgroundColor: PALETTE.white,
    color: PALETTE.ink,
    paddingBottom: 16,
  },
  header: {
    backgroundColor: PALETTE.obsidian,
    paddingTop: 18,
    paddingBottom: 16,
    paddingHorizontal: 26,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: PALETTE.amber,
  },
  headerLeft: {
    flex: 1,
    paddingRight: 14,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  kickerText: {
    fontSize: 7.5,
    fontWeight: "bold",
    color: PALETTE.mintBright,
    letterSpacing: 1.2,
    marginLeft: 6,
  },
  name: {
    fontSize: 21,
    fontWeight: "bold",
    color: PALETTE.white,
    letterSpacing: -0.3,
    marginBottom: 5,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: 2,
  },
  contactItem: {
    fontSize: 7.8,
    color: "#CBD5E1",
    marginRight: 10,
    marginBottom: 2,
  },
  contactLink: {
    fontSize: 7.8,
    color: PALETTE.amberSoft,
    textDecoration: "none",
    marginRight: 10,
    marginBottom: 2,
  },
  headerRight: {
    alignItems: "center",
    width: 104,
  },
  avatarWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: PALETTE.amberSoft,
    overflow: "hidden",
    backgroundColor: PALETTE.slatePanel,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    objectFit: "cover",
  },
  remotePill: {
    marginTop: 5,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: PALETTE.mintBright,
    borderRadius: 3,
    paddingVertical: 2,
    paddingHorizontal: 5,
  },
  remotePillText: {
    fontSize: 5.8,
    fontWeight: "bold",
    color: PALETTE.mintBright,
    letterSpacing: 0.5,
  },
  metricsStrip: {
    flexDirection: "row",
    paddingHorizontal: 26,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 8,
  },
  metricCard: {
    flex: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderTopWidth: 2.5,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  metricValue: {
    fontSize: 10.5,
    fontWeight: "bold",
    marginBottom: 1.5,
  },
  metricLabel: {
    fontSize: 6.8,
    color: PALETTE.body,
    lineHeight: 1.25,
  },
  bodyGrid: {
    flexDirection: "row",
    paddingHorizontal: 26,
    paddingTop: 6,
    gap: 16,
  },
  mainCol: {
    flex: 1.62,
  },
  sideCol: {
    flex: 1,
    backgroundColor: PALETTE.lightBg,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 6,
    padding: 11,
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    marginTop: 7,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.border,
  },
  sectionHeadFirst: {
    marginTop: 0,
  },
  sectionBar: {
    width: 3,
    height: 9,
    backgroundColor: PALETTE.amber,
    marginRight: 6,
    borderRadius: 1,
  },
  sectionBarMint: {
    backgroundColor: PALETTE.mint,
  },
  sectionBarIndigo: {
    backgroundColor: PALETTE.indigo,
  },
  sectionTitle: {
    fontSize: 8.2,
    fontWeight: "bold",
    color: PALETTE.ink,
    letterSpacing: 0.9,
  },
  profileText: {
    fontSize: 8.1,
    lineHeight: 1.42,
    color: PALETTE.body,
    marginBottom: 4,
  },
  expItem: {
    marginBottom: 7.5,
    paddingLeft: 8,
    borderLeftWidth: 1.5,
    borderLeftColor: "#CBD5E1",
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 1.5,
  },
  expRole: {
    fontSize: 9.2,
    fontWeight: "bold",
    color: PALETTE.ink,
  },
  expCompany: {
    fontSize: 8.2,
    fontWeight: "bold",
    color: "#B45309",
    marginBottom: 2.5,
  },
  expMeta: {
    fontSize: 6.9,
    color: PALETTE.muted,
    textAlign: "right",
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 2,
    paddingRight: 2,
  },
  bulletDot: {
    fontSize: 7.5,
    color: PALETTE.amber,
    fontWeight: "bold",
    marginRight: 4,
    marginTop: 0.5,
  },
  bulletText: {
    flex: 1,
    fontSize: 7.7,
    lineHeight: 1.35,
    color: PALETTE.body,
  },
  projCard: {
    backgroundColor: PALETTE.white,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderLeftWidth: 2.5,
    borderLeftColor: PALETTE.indigo,
    borderRadius: 4,
    padding: 6.5,
    marginBottom: 6,
  },
  projHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  projName: {
    fontSize: 8.1,
    fontWeight: "bold",
    color: PALETTE.ink,
  },
  projTag: {
    fontSize: 6.3,
    fontWeight: "bold",
    color: PALETTE.indigo,
    backgroundColor: PALETTE.indigoBg,
    paddingVertical: 1.5,
    paddingHorizontal: 4,
    borderRadius: 2,
  },
  projDesc: {
    fontSize: 7.2,
    lineHeight: 1.32,
    color: PALETTE.body,
  },
  skillGroup: {
    marginBottom: 6,
  },
  skillGroupTitle: {
    fontSize: 7.2,
    fontWeight: "bold",
    color: PALETTE.ink,
    marginBottom: 3,
  },
  pillsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  pill: {
    fontSize: 6.7,
    paddingVertical: 2,
    paddingHorizontal: 5,
    borderRadius: 3,
    borderWidth: 0.75,
    marginRight: 3.5,
    marginBottom: 3.5,
  },
  edgeRow: {
    marginBottom: 5.5,
  },
  edgeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 1,
  },
  edgeDot: {
    width: 5,
    height: 5,
    backgroundColor: PALETTE.mint,
    borderRadius: 1,
    marginRight: 5,
  },
  edgeTitle: {
    fontSize: 7.5,
    fontWeight: "bold",
    color: "#0F766E",
  },
  edgeText: {
    fontSize: 7.1,
    lineHeight: 1.3,
    color: PALETTE.body,
  },
  eduItem: {
    marginBottom: 4,
  },
  eduTitle: {
    fontSize: 7.5,
    fontWeight: "bold",
    color: PALETTE.ink,
  },
  eduMeta: {
    fontSize: 6.9,
    color: PALETTE.muted,
  },
  langLine: {
    marginTop: 2,
    fontSize: 7.1,
    lineHeight: 1.3,
    color: PALETTE.body,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: PALETTE.border,
  },
  footer: {
    position: "absolute",
    bottom: 11,
    left: 26,
    right: 26,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.75,
    borderTopColor: PALETTE.border,
    paddingTop: 5,
  },
  footerText: {
    fontSize: 6.8,
    color: PALETTE.muted,
  },
  footerLink: {
    fontSize: 6.8,
    color: PALETTE.indigo,
    textDecoration: "none",
    fontWeight: "bold",
  },
});

function toneStyle(tone) {
  if (tone === "amber") {
    return {
      bg: PALETTE.amberBg,
      border: PALETTE.amberBorder,
      top: PALETTE.amber,
      val: "#B45309",
      pillBg: "#FEF3C7",
      pillBorder: "#FCD34D",
      pillText: "#92400E",
    };
  }
  if (tone === "mint") {
    return {
      bg: PALETTE.mintBg,
      border: PALETTE.mintBorder,
      top: PALETTE.mint,
      val: "#047857",
      pillBg: "#D1FAE5",
      pillBorder: "#6EE7B7",
      pillText: "#065F46",
    };
  }
  if (tone === "indigo") {
    return {
      bg: PALETTE.indigoBg,
      border: PALETTE.indigoBorder,
      top: PALETTE.indigo,
      val: "#4338CA",
      pillBg: "#E0E7FF",
      pillBorder: "#A5B4FC",
      pillText: "#3730A3",
    };
  }
  return {
    bg: PALETTE.lightBg,
    border: PALETTE.border,
    top: "#475569",
    val: PALETTE.ink,
    pillBg: "#E2E8F0",
    pillBorder: "#CBD5E1",
    pillText: PALETTE.ink,
  };
}

function BrandMark() {
  return e(
    Svg,
    { width: 11, height: 11, viewBox: "0 0 16 16" },
    e(Rect, { x: 1, y: 1, width: 6, height: 6, fill: PALETTE.amberSoft }),
    e(Rect, { x: 9, y: 1, width: 6, height: 6, fill: PALETTE.mintBright }),
    e(Rect, { x: 1, y: 9, width: 6, height: 6, fill: PALETTE.amberSoft, opacity: 0.7 }),
    e(Circle, { cx: 12, cy: 12, r: 2.5, fill: PALETTE.white }),
  );
}

function SectionHeading({ title, barStyle = null, first = false }) {
  return e(
    View,
    { style: first ? [styles.sectionHead, styles.sectionHeadFirst] : styles.sectionHead },
    e(View, { style: barStyle ? [styles.sectionBar, barStyle] : styles.sectionBar }),
    e(Text, { style: styles.sectionTitle }, title),
  );
}

export function buildResumeDocument(locale, avatarDataUri) {
  const c = COPY[locale];

  return e(
    Document,
    {
      title: `Juan Daniel Castaneda Puello - CV (${locale.toUpperCase()})`,
      author: "Juan Daniel Castañeda Puello",
      subject: c.role,
    },
    e(
      Page,
      { size: "A4", style: styles.page },
      // HEADER
      e(
        View,
        { style: styles.header },
        e(
          View,
          { style: styles.headerLeft },
          e(
            View,
            { style: styles.kickerRow },
            e(BrandMark),
            e(Text, { style: styles.kickerText }, c.role),
          ),
          e(Text, { style: styles.name }, "Juan Daniel Castañeda Puello"),
          e(
            View,
            { style: styles.contactRow },
            e(Text, { style: styles.contactItem }, c.location),
            e(Text, { style: styles.contactItem }, c.phone),
            e(Link, { src: `mailto:${c.email}`, style: styles.contactLink }, c.email),
            e(Link, { src: c.linkedinUrl, style: styles.contactLink }, c.linkedinLabel),
            e(Link, { src: c.githubUrl, style: styles.contactLink }, c.githubLabel),
            e(Link, { src: c.portfolioUrl, style: styles.contactLink }, c.portfolioLabel),
          ),
        ),
        e(
          View,
          { style: styles.headerRight },
          e(
            View,
            { style: styles.avatarWrap },
            e(Image, { src: avatarDataUri, style: styles.avatar }),
          ),
          e(
            View,
            { style: styles.remotePill },
            e(Text, { style: styles.remotePillText }, c.remoteBadge),
          ),
        ),
      ),

      // METRICS STRIP
      e(
        View,
        { style: styles.metricsStrip },
        ...c.metrics.map((m) => {
          const t = toneStyle(m.tone);
          return e(
            View,
            {
              key: m.value,
              style: [
                styles.metricCard,
                { backgroundColor: t.bg, borderColor: t.border, borderTopColor: t.top },
              ],
            },
            e(Text, { style: [styles.metricValue, { color: t.val }] }, m.value),
            e(Text, { style: styles.metricLabel }, m.label),
          );
        }),
      ),

      // TWO-COLUMN BODY
      e(
        View,
        { style: styles.bodyGrid },
        // LEFT COLUMN
        e(
          View,
          { style: styles.mainCol },
          e(SectionHeading, { title: c.sections.profile, first: true }),
          e(Text, { style: styles.profileText }, c.profileText),

          e(SectionHeading, { title: c.sections.experience }),
          ...c.experience.map((job, idx) =>
            e(
              View,
              { key: `${job.company}-${idx}`, style: styles.expItem },
              e(
                View,
                { style: styles.expHeader },
                e(
                  View,
                  { style: { flex: 1, paddingRight: 6 } },
                  e(Text, { style: styles.expRole }, job.role),
                  e(Text, { style: styles.expCompany }, job.company),
                ),
                e(
                  View,
                  null,
                  e(Text, { style: styles.expMeta }, job.period),
                  e(Text, { style: styles.expMeta }, job.mode),
                ),
              ),
              ...job.bullets.map((b, bIdx) =>
                e(
                  View,
                  { key: bIdx, style: styles.bulletRow },
                  e(Text, { style: styles.bulletDot }, "•"),
                  e(Text, { style: styles.bulletText }, b),
                ),
              ),
            ),
          ),

          e(SectionHeading, { title: c.sections.projects, barStyle: styles.sectionBarIndigo }),
          ...c.projects.map((p) =>
            e(
              View,
              { key: p.name, style: styles.projCard },
              e(
                View,
                { style: styles.projHeader },
                e(Text, { style: styles.projName }, p.name),
                e(Text, { style: styles.projTag }, p.tag),
              ),
              e(Text, { style: styles.projDesc }, p.desc),
            ),
          ),
        ),

        // RIGHT SIDEBAR
        e(
          View,
          { style: styles.sideCol },
          e(SectionHeading, { title: c.sections.skills, barStyle: styles.sectionBarIndigo, first: true }),
          ...c.skillGroups.map((group) => {
            const t = toneStyle(group.tone);
            return e(
              View,
              { key: group.title, style: styles.skillGroup },
              e(Text, { style: styles.skillGroupTitle }, group.title),
              e(
                View,
                { style: styles.pillsWrap },
                ...group.items.map((item) =>
                  e(
                    Text,
                    {
                      key: item,
                      style: [
                        styles.pill,
                        { backgroundColor: t.pillBg, borderColor: t.pillBorder, color: t.pillText },
                      ],
                    },
                    item,
                  ),
                ),
              ),
            );
          }),

          e(SectionHeading, { title: c.sections.edge, barStyle: styles.sectionBarMint }),
          ...c.edgeItems.map((item) =>
            e(
              View,
              { key: item.title, style: styles.edgeRow },
              e(
                View,
                { style: styles.edgeHeader },
                e(View, { style: styles.edgeDot }),
                e(Text, { style: styles.edgeTitle }, item.title),
              ),
              e(Text, { style: styles.edgeText }, item.text),
            ),
          ),

          e(SectionHeading, { title: c.sections.education }),
          ...c.education.map((edu) =>
            e(
              View,
              { key: edu.title, style: styles.eduItem },
              e(Text, { style: styles.eduTitle }, edu.title),
              e(Text, { style: styles.eduMeta }, edu.meta),
            ),
          ),
          e(Text, { style: styles.langLine }, c.languages),
        ),
      ),

      // FOOTER
      e(
        View,
        { style: styles.footer },
        e(Text, { style: styles.footerText }, "Juan Daniel Castañeda Puello · Bogotá, Colombia"),
        e(Link, { src: c.portfolioUrl, style: styles.footerLink }, c.footer),
      ),
    ),
  );
}

async function main() {
  const root = process.cwd();
  const avatarPath = path.join(root, "public", "portfolio", "juan-avatar.jpg");
  const avatarBytes = await fs.readFile(avatarPath);
  const avatarDataUri = `data:image/jpeg;base64,${avatarBytes.toString("base64")}`;

  for (const locale of ["en", "es"]) {
    const doc = buildResumeDocument(locale, avatarDataUri);
    const pdfBuffer = await renderToBuffer(doc);
    const outPath = path.join(root, "public", "portfolio", `juan-daniel-castaneda-${locale}.pdf`);
    await fs.writeFile(outPath, new Uint8Array(pdfBuffer));
    console.log(`Generated ${outPath} (${pdfBuffer.length} bytes)`);
  }
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("generate-cv.mjs")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
