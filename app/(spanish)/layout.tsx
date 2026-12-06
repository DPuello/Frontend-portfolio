import {
  documentMetadata,
  documentViewport,
  PortfolioDocument,
} from "@/components/portfolio/document";

export const metadata = documentMetadata;
export const viewport = documentViewport;

export default function SpanishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortfolioDocument lang="es">{children}</PortfolioDocument>;
}
