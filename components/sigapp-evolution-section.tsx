"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { title, subtitle } from "@/components/primitives";
import { useTranslation } from "@/hooks/useTranslation";

type EvolutionItem = {
  module: string;
  description: string;
  beforeImage: string;
  afterImage?: string;
};

export function SigappEvolutionSection() {
  const { t } = useTranslation("sigappEvolution");
  const items = t("items", [], true) as EvolutionItem[];

  return (
    <section className="py-16 w-full" id="sigapp-evolution">
      <div className="text-center mb-12">
        <h2 className={title({ size: "sm" })}>{t("title")}</h2>
        <p className={subtitle({ class: "mt-4" })}>{t("subtitle")}</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 space-y-8">
        {items.map((item, index) => {
          const afterImage = item.afterImage || item.beforeImage;

          return (
            <motion.article
              key={`${item.module}-${index}`}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-default-200 bg-content1/90 backdrop-blur-sm p-5 md:p-6"
              initial={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
            >
              <h3 className="text-xl font-bold">{item.module}</h3>
              <p className="text-default-600 mt-2">{item.description}</p>

              <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div>
                  <p className="text-sm font-semibold text-default-700 mb-3">
                    {t("beforeLabel")}
                  </p>
                  <div className="relative w-full h-[420px] rounded-xl overflow-hidden border border-default-200">
                    <Image
                      fill
                      alt={`${item.module} antes`}
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      src={item.beforeImage}
                    />
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-default-700 mb-3">
                    {t("afterLabel")}
                  </p>
                  <div className="relative w-full h-[420px] rounded-xl overflow-hidden border border-default-200">
                    <Image
                      fill
                      alt={`${item.module} despues`}
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      src={afterImage}
                    />
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
