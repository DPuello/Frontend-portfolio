import { Portfolio, portfolioMetadata } from "@/components/portfolio/portfolio";

export const metadata = portfolioMetadata("es");

export default function SpanishHomePage() {
  return <Portfolio locale="es" />;
}
