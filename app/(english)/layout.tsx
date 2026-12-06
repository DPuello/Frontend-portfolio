import {
  documentMetadata,
  documentViewport,
  PortfolioDocument,
} from "@/components/portfolio/document";

export const metadata = documentMetadata;
export const viewport = documentViewport;

export default function EnglishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortfolioDocument lang="en">{children}</PortfolioDocument>;
}
