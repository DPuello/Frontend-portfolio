import type { Metadata } from "next";

import Image from "next/image";

import {
  archive,
  capabilities,
  career,
  cases,
  copy,
  impactSignals,
  profile,
  type PortfolioLocale,
} from "./content";
import { ProjectShelf } from "./project-shelf";
import { IslandProvider, IslandScene } from "./island";
import { ActionDrawer } from "./action-drawer";
import { MapDrawer } from "./arcade";
import { ViewportMotion } from "./viewport-motion";

type IconName = "arrow" | "down" | "download" | "plus" | "up" | "mail";

function Icon({ name }: { name: IconName }) {
  const paths = {
    arrow: "M5 19 19 5M8 5h11v11",
    down: "M12 4v16m-6-6 6 6 6-6",
    up: "M12 20V4m-6 6 6-6 6 6",
    download: "M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4",
    plus: "M12 5v14M5 12h14",
    mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[name]} />
    </svg>
  );
}

const navIds = ["projects", "experience", "about"] as const;

const diagrams = {
  sigapp: {
    en: [
      "Field capture",
      "Local storage",
      "Confirmed sync",
      "NFC · forms",
      "SQLite",
      "Server",
    ],
    es: [
      "Captura en campo",
      "Datos locales",
      "Sincronización",
      "NFC · formularios",
      "SQLite",
      "Servidor",
    ],
  },
  rab2b: {
    en: [
      "Legacy UI",
      "Component library",
      "Vue · Pardot",
      "Templates",
      "Web Components",
      "Delivery",
    ],
    es: [
      "Interfaces legadas",
      "Biblioteca de UI",
      "Vue · Pardot",
      "Plantillas",
      "Web Components",
      "Entrega",
    ],
  },
  cintia: {
    en: [
      "Topic routing",
      "Conversational UI",
      "Search & feedback",
      "Intent gates",
      "Live chat state",
      "Quality loop",
    ],
    es: [
      "Enrutamiento",
      "UI conversacional",
      "Búsqueda y feedback",
      "Selección guiada",
      "Estado en vivo",
      "Evaluación IA",
    ],
  },
};

function CaseArt({
  art,
  locale,
}: {
  art: (typeof cases)[number]["art"];
  locale: PortfolioLocale;
}) {
  if (art === "axxus") {
    const images = ["axxus-discovery", "axxus-floorplan", "axxus-project"];

    return (
      <div className="case-art case-art--axxus">
        {images.map((image, i) => (
          <div key={image} className={`phone phone--${i + 1}`}>
            <Image
              unoptimized
              alt={copy[locale].axxusAlt[i]}
              height={960}
              sizes="(max-width: 600px) 30vw, 230px"
              src={`/portfolio/${image}.webp`}
              width={435}
            />
          </div>
        ))}
      </div>
    );
  }

  const items = diagrams[art][locale];

  return (
    <div className={`case-art case-art--${art}`}>
      <div className="case-diagram">
        {items.slice(0, 3).map((label, i) => (
          <div key={label} className="case-node">
            <span
              aria-hidden="true"
              className={`case-node-icon case-node-icon--${i}`}
            >
              <i />
              <i />
              <i />
            </span>
            <strong>{label}</strong>
            <small>{items[i + 3]}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function portfolioMetadata(locale: PortfolioLocale): Metadata {
  const text = copy[locale];
  const title = `${profile.name} | ${locale === "en" ? "Product Engineer" : "Ingeniería de producto"}`;
  const path = locale === "en" ? "/" : "/es";

  return {
    title,
    description: text.intro,
    alternates: {
      canonical: path,
      languages: { en: "/", es: "/es", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      url: path,
      title,
      description: text.intro,
      locale: locale === "en" ? "en_US" : "es_CO",
      alternateLocale: [locale === "en" ? "es_CO" : "en_US"],
      images: [
        {
          url: "/portfolio/voxel-valley.webp",
          width: 1400,
          height: 800,
          alt: profile.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: text.intro,
      images: ["/portfolio/voxel-valley.webp"],
    },
  };
}

export function Portfolio({ locale }: { locale: PortfolioLocale }) {
  const text = copy[locale];
  const resume = `/portfolio/juan-daniel-castaneda-${locale}.pdf`;

  return (
    <IslandProvider>
      <div className="portfolio" id="top" lang={locale}>
        <a className="skip-link" href="#main-content">
          {text.skip}
        </a>
        <header className="site-header">
          <div className="site-header-inner wrap">
            <a
              aria-label={text.brand}
              className="site-brand"
              href={locale === "en" ? "/" : "/es"}
            >
              <span aria-hidden="true" className="brand-mark">
                <span />
                <span />
                <span />
              </span>
              <span>
                JUAN<span className="brand-last"> / CASTAÑEDA</span>
              </span>
            </a>
            <nav
              aria-label={
                locale === "en" ? "Main navigation" : "Navegación principal"
              }
              className="site-nav"
            >
              {navIds.map((id, i) => (
                <a key={id} href={`#${id}`}>
                  {text.nav[i]}
                </a>
              ))}
              <a href="#arcade">{locale === "es" ? "Isla" : "Island"}</a>
            </nav>
            <div className="site-actions">
              <a
                aria-label={locale === "en" ? "Español" : "English"}
                className="locale-link"
                href={locale === "en" ? "/es" : "/"}
                hrefLang={locale === "en" ? "es" : "en"}
                lang={locale === "en" ? "es" : "en"}
              >
                {locale === "en" ? "ES" : "EN"}
              </a>
              <a className="header-contact" href="#contact">
                {text.contact}
                <Icon name="arrow" />
              </a>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          <ViewportMotion />
          <section aria-labelledby="hero-title" className="hero">
            <div className="hero-content wrap">
              <div className="hero-copy">
                <div>
                  <p className="kicker hero-role">{text.role}</p>
                  <h1 id="hero-title">
                    Juan Daniel
                    <br />
                    <em>
                      Castañeda<span>.</span>
                    </em>
                  </h1>
                </div>
                <div>
                  <p className="hero-intro">{text.intro}</p>
                  <div className="hero-actions">
                    <a className="action primary" href="#projects">
                      {text.viewWork}
                      <Icon name="down" />
                    </a>
                    <a download className="action secondary" href={resume}>
                      {text.cv}
                      <Icon name="download" />
                    </a>
                  </div>
                </div>
              </div>
              <IslandScene locale={locale} />
              <div className="hero-foot">
                <span>
                  <i />
                  {text.location}
                </span>
                <span className="status-line">
                  <i />
                  {text.availability}
                </span>
              </div>
              <dl
                aria-label={
                  locale === "en" ? "Profile highlights" : "Resumen del perfil"
                }
                className="signal-strip"
              >
                {impactSignals.map((item) => (
                  <div key={item.value.en}>
                    <dt>{item.value[locale]}</dt>
                    <dd>{item.label[locale]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section
            aria-labelledby="work-title"
            className="section work-section wrap voxel-section"
            id="projects"
          >
            <div className="section-head">
              <div>
                <p className="kicker">{text.workLabel}</p>
                <h2 id="work-title">{text.workTitle}</h2>
              </div>
              <p>{text.workIntro}</p>
            </div>
            <div className="case-layout">
              {cases.map((project) => (
                <article
                  key={project.id}
                  className={`case-card case-card--${project.art}`}
                  id={project.id}
                >
                  <CaseArt art={project.art} locale={locale} />
                  <div className="case-body">
                    <p className="case-category">
                      {project.name}
                      <span />
                      {project.field[locale]}
                    </p>
                    <h3>{project.title[locale]}</h3>
                    <p>{project.intro[locale]}</p>
                    <ul
                      aria-label={
                        locale === "en" ? "Technologies" : "Tecnologías"
                      }
                      className="tag-list"
                    >
                      {project.stack.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <ActionDrawer
                      kind={
                        project.art === "axxus"
                          ? "bow"
                          : project.art === "sigapp"
                            ? "cartridge"
                            : project.art === "cintia"
                              ? "camera"
                              : "signal"
                      }
                      label={text.readCase}
                      name={text.readCase + " — " + project.name}
                    >
                      <div>
                        <h4>{text.contribution}</h4>
                        <ul>
                          {project.points.map((item) => (
                            <li key={item.en}>{item[locale]}</li>
                          ))}
                        </ul>
                      </div>
                    </ActionDrawer>
                  </div>
                </article>
              ))}
            </div>
            <div className="archive">
              <p className="kicker">{text.archiveLabel}</p>
              <h3>{text.archiveTitle}</h3>
              <ActionDrawer
                kind="pinata"
                label={
                  locale === "es"
                    ? "Abrir el archivo de proyectos"
                    : "Open the project archive"
                }
              >
                <ProjectShelf locale={locale}>
                  {archive.map((project) => (
                    <article
                      key={project.name}
                      className={`archive-card${"image" in project ? " archive-card--image" : ""}`}
                      id={
                        project.name === "Universidad de La Sabana"
                          ? "immersive"
                          : undefined
                      }
                    >
                      {"image" in project && (
                        <div
                          className={`archive-image archive-image--${project.image}`}
                        >
                          <Image
                            unoptimized
                            alt=""
                            height={370}
                            sizes="(max-width: 620px) 90vw, (max-width: 950px) 44vw, 28vw"
                            src={`/portfolio/${project.image}.webp`}
                            width={640}
                          />
                        </div>
                      )}
                      <div className="archive-body">
                        <p className="kicker">{project.type[locale]}</p>
                        <h4>{project.name}</h4>
                        <p>{project.detail[locale]}</p>
                      </div>
                    </article>
                  ))}
                </ProjectShelf>
              </ActionDrawer>
            </div>
          </section>

          <section
            aria-labelledby="experience-title"
            className="section experience-section voxel-section"
            id="experience"
          >
            <div className="wrap">
              <div className="section-head">
                <div>
                  <p className="kicker">{text.experienceLabel}</p>
                  <h2 id="experience-title">{text.experienceTitle}</h2>
                </div>
                <p>{text.experienceIntro}</p>
              </div>
              <ol className="experience-list">
                {career.map((job) => (
                  <li key={job.period.en}>
                    <span className="job-period">{job.period[locale]}</span>
                    <div>
                      <h3>{job.company}</h3>
                      <p className="job-title">{job.role[locale]}</p>
                    </div>
                    <p>{job.summary[locale]}</p>
                  </li>
                ))}
              </ol>
              <MapDrawer locale={locale} />
            </div>
          </section>

          <section
            aria-labelledby="about-title"
            className="section about-section wrap voxel-section"
            id="about"
          >
            <div className="about-intro">
              <div className="portrait">
                <Image
                  unoptimized
                  alt={profile.name}
                  height={395}
                  sizes="(max-width: 650px) 144px, 232px"
                  src="/portfolio/juan.webp"
                  width={360}
                />
              </div>
              <div>
                <p className="kicker">{text.aboutLabel}</p>
                <h2 id="about-title">{text.aboutTitle}</h2>
                <p>{text.about}</p>
                <ul>
                  <li>{text.degree}</li>
                  <li>{text.languages}</li>
                </ul>
                <a
                  className="text-link"
                  href="https://dpuello.github.io/Juan-Daniel-Castaneda/"
                >
                  {text.creative}
                  <Icon name="arrow" />
                </a>
              </div>
            </div>
            <ActionDrawer
              kind="camera"
              label={
                locale === "es" ? "Ver mis herramientas" : "See my toolkit"
              }
            >
              <dl className="skills-grid">
                {capabilities.map((item) => (
                  <div key={item.name.en}>
                    <dt>{item.name[locale]}</dt>
                    <dd>{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </ActionDrawer>
          </section>

          <section
            aria-labelledby="contact-title"
            className="contact-section wrap voxel-section"
            id="contact"
          >
            <div className="contact-panel">
              <div>
                <p className="kicker">
                  <span />
                  {text.contactLabel}
                </p>
                <h2 id="contact-title">{text.contactTitle}</h2>
                <p>{text.contactBody}</p>
              </div>
              <div className="contact-actions">
                <a className="action primary" href={`mailto:${profile.email}`}>
                  {text.email}
                  <Icon name="mail" />
                </a>
                <a className="action secondary" href={profile.linkedIn}>
                  LinkedIn
                  <Icon name="arrow" />
                </a>
                <a className="action secondary" href={profile.github}>
                  GitHub
                  <Icon name="arrow" />
                </a>
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer wrap">
          <p>{text.footer}</p>
          <a href="#top">
            {text.back}
            <Icon name="up" />
          </a>
        </footer>
      </div>
    </IslandProvider>
  );
}
