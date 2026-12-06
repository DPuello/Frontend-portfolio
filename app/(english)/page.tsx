import { Portfolio, portfolioMetadata } from "@/components/portfolio/portfolio";

export const metadata = portfolioMetadata("en");

export default function HomePage() {
  return <Portfolio locale="en" />;
}
