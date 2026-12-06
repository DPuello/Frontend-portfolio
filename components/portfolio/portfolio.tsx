import type { Metadata } from "next";
import Image from "next/image";

import {
  archive,
  capabilities,
  career,
  cases,
  copy,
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
    <svg viewBox="0 0 24 24" aria-hidden="true">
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
          <div className={`phone phone--${i + 1}`} key={image}>
            <Image
              src={`/portfolio/${image}.webp`}
              alt={copy[locale].axxusAlt[i]}
              width={435}
              height={960}
              sizes="(max-width: 600px) 30vw, 230px"
              unoptimized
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
          <div className="case-node" key={label}>
            <span
              className={`case-node-icon case-node-icon--${i}`}
              aria-hidden="true"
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
              className="site-brand"
              href={locale === "en" ? "/" : "/es"}
              aria-label={text.brand}
            >
              <span className="brand-mark" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span>
                JUAN<span className="brand-last"> / CASTAÑEDA</span>
              </span>
            </a>
            <nav
              className="site-nav"
              aria-label={
                locale === "en" ? "Main navigation" : "Navegación principal"
              }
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
                className="locale-link"
                href={locale === "en" ? "/es" : "/"}
                hrefLang={locale === "en" ? "es" : "en"}
                lang={locale === "en" ? "es" : "en"}
                aria-label={locale === "en" ? "Español" : "English"}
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
          <section className="hero" aria-labelledby="hero-title">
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
                    <a className="action secondary" href={resume} download>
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
            </div>
          </section>

          <section
            className="section work-section wrap voxel-section"
            id="projects"
            aria-labelledby="work-title"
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
                  id={project.id}
                  className={`case-card case-card--${project.art}`}
                  key={project.id}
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
                      className="tag-list"
                      aria-label={
                        locale === "en" ? "Technologies" : "Tecnologías"
                      }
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
                      id={
                        project.name === "Universidad de La Sabana"
                          ? "immersive"
                          : undefined
                      }
                      key={project.name}
                      className={`archive-card${"image" in project ? " archive-card--image" : ""}`}
                    >
                      {"image" in project && (
                        <div
                          className={`archive-image archive-image--${project.image}`}
                        >
                          <Image
                            src={`/portfolio/${project.image}.webp`}
                            alt=""
                            width={640}
                            height={370}
                            sizes="(max-width: 620px) 90vw, (max-width: 950px) 44vw, 28vw"
                            unoptimized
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
            className="section experience-section voxel-section"
            id="experience"
            aria-labelledby="experience-title"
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
            className="section about-section wrap voxel-section"
            id="about"
            aria-labelledby="about-title"
          >
            <div className="about-intro">
              <div className="portrait">
                <Image
                  src="/portfolio/juan.webp"
                  alt={profile.name}
                  width={360}
                  height={395}
                  sizes="(max-width: 650px) 144px, 232px"
                  unoptimized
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
            className="contact-section wrap voxel-section"
            id="contact"
            aria-labelledby="contact-title"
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
