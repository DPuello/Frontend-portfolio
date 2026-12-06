"use client";

import { Chip } from "@heroui/react";
import { motion } from "framer-motion";

import { title, subtitle } from "@/components/primitives";
import { useTranslation } from "@/hooks/useTranslation";

type Study = {
  title: string;
  period: string;
  context: string;
  goal: string;
  responsibilities: string[];
  impact: string[];
  stack: string[];
};

export function MobileWorkSection() {
  const { t } = useTranslation("mobileWork");
  const studies = t("studies", [], true) as Study[];

  return (
    <section className="py-16 w-full" id="mobile-work">
      <div className="text-center mb-12">
        <h2 className={title({ size: "sm" })}>{t("title")}</h2>
        <p className={subtitle({ class: "mt-4" })}>{t("subtitle")}</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 space-y-8">
        {studies.map((study, index) => (
          <motion.article
            key={`${study.title}-${index}`}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-content1 p-6 border border-default-200 shadow-sm relative overflow-hidden"
            initial={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.45, delay: index * 0.12 }}
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(0,135,255,0.12),transparent_45%)]" />
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
              <h3 className="text-2xl font-bold">{study.title}</h3>
              <p className="text-sm text-default-700 bg-primary/10 px-3 py-1 rounded-full w-fit">
                {study.period}
              </p>
            </div>

            <p className="mt-3 text-default-700">{study.context}</p>
            <p className="mt-2 text-default-600">{study.goal}</p>

            <div className="mt-5">
              <h4 className="text-lg font-semibold">{t("responsibilitiesTitle")}</h4>
              <ul className="mt-2 grid gap-2">
                {study.responsibilities.map((point, pointIndex) => (
                  <li
                    key={`responsibility-${pointIndex}`}
                    className="text-default-600"
                  >
                    - {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h4 className="text-lg font-semibold">{t("impactTitle")}</h4>
              <ul className="mt-2 grid gap-2">
                {study.impact.map((point, pointIndex) => (
                  <li key={`impact-${pointIndex}`} className="text-default-600">
                    - {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {study.stack.map((tag) => (
                <Chip
                  key={`${study.title}-${tag}`}
                  className="text-xs bg-secondary/10"
                  variant="flat"
                >
                  {tag}
                </Chip>
              ))}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
