"use client";

import { useState } from "react";

import { ResumeGenerator } from "./resume-pdf";
import { ResumeFallbackGenerator } from "./resume-fallback";

import { useTranslation } from "@/hooks/useTranslation";

export const ResumeDownloadButton = () => {
  const [clientSideFailed, setClientSideFailed] = useState(false);
  const { t, locale } = useTranslation("about");

  // Define error handler function
  const handleClientSideError = () => {
    console.error(
      "PDF generation failed in client, switching to server-side generation",
    );
    setClientSideFailed(true);
  };

  // Create a translation function that handles the resume content properly
  const translationFunc = (key: string) => {
    try {
      if (key === "currentLocale") {
        return locale;
      }
      const translationKey = key.startsWith("resumeContent.")
        ? key
        : `resumeContent.${key}`;

      return t(translationKey, undefined, true);
    } catch (error) {
      console.error(`Translation error for key: ${key}`, error);

      return undefined;
    }
  };

  // Get appropriate download text based on locale
  const downloadText = t(
    "resume",
    locale === "es" ? "Descargar Currículum" : "Download Resume",
  );

  // Render appropriate component based on state
  return clientSideFailed ? (
    <ResumeFallbackGenerator />
  ) : (
    <ResumeGenerator
      downloadText={downloadText}
      resumeContent={translationFunc}
      onError={handleClientSideError}
    />
  );
};
