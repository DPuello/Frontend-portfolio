"use client";

import { motion } from "framer-motion";

import { title, subtitle } from "@/components/primitives";
import { useTranslation } from "@/hooks/useTranslation";

type StackCategory = {
  name: string;
  items: string[];
};

type TrainingItem = {
  title: string;
  provider: string;
  focus: string;
};

export function StackSection() {
  const { t } = useTranslation("stack");
  const categories = t("categories", [], true) as StackCategory[];
  const training = t("backendTraining", [], true) as TrainingItem[];

  return (
    <section className="py-16 w-full" id="stack">
      <div className="text-center mb-12">
        <h2 className={title({ size: "sm" })}>{t("title")}</h2>
        <p className={subtitle({ class: "mt-4" })}>{t("subtitle")}</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {categories.map((category, index) => (
          <motion.article
            key={category.name}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-default-200 bg-content1 p-5"
            initial={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.35, delay: index * 0.07 }}
          >
            <h3 className="text-lg font-bold">{category.name}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {category.items.map((item) => (
                <span
                  key={`${category.name}-${item}`}
                  className="text-sm px-3 py-1 rounded-full bg-primary/10 text-default-700"
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.article>
        ))}
      </div>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto px-4 mt-8 rounded-xl border border-default-200 bg-content1 p-6"
        initial={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <h3 className="text-xl font-bold">{t("backendTitle")}</h3>
        <p className="mt-2 text-default-600">{t("backendDescription")}</p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {training.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="rounded-lg border border-default-100 p-4"
            >
              <h4 className="font-semibold">{item.title}</h4>
              <p className="text-sm text-default-600 mt-1">{item.provider}</p>
              <p className="text-sm text-default-700 mt-2">{item.focus}</p>
            </article>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
