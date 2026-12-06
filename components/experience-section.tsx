"use client";

import { motion } from "framer-motion";

import { title, subtitle } from "@/components/primitives";
import { useTranslation } from "@/hooks/useTranslation";

type ExperienceItem = {
  position: string;
  company: string;
  period: string;
  mode: string;
  summary: string;
  highlights: string[];
};

export function ExperienceSection() {
  const { t } = useTranslation("experienceSection");
  const items = t("items", [], true) as ExperienceItem[];

  return (
    <section className="py-16 w-full" id="experience">
      <div className="text-center mb-12">
        <h2 className={title({ size: "sm" })}>{t("title")}</h2>
        <p className={subtitle({ class: "mt-4" })}>{t("subtitle")}</p>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        <div className="relative">
          <div className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-secondary/80 via-primary/60 to-transparent" />

          <div className="space-y-8">
            {items.map((item, index) => (
              <motion.article
                key={`${item.company}-${index}`}
                animate={{ opacity: 1, y: 0 }}
                className="relative pl-12"
                initial={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
              >
                <span className="absolute left-[9px] top-2 h-3 w-3 rounded-full bg-secondary shadow-[0_0_0_4px_rgba(0,135,255,0.15)]" />

                <div className="rounded-xl border border-default-200 bg-content1/85 backdrop-blur-sm p-6 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold">{item.position}</h3>
                      <p className="text-default-700">{item.company}</p>
                    </div>
                    <div className="text-sm text-default-600 md:text-right">
                      <p>{item.period}</p>
                      <p>{item.mode}</p>
                    </div>
                  </div>

                  <p className="mt-4 text-default-700">{item.summary}</p>

                  <ul className="mt-4 grid gap-2">
                    {item.highlights.map((highlight, highlightIndex) => (
                      <li
                        key={`${item.company}-highlight-${highlightIndex}`}
                        className="text-default-600"
                      >
                        - {highlight}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
