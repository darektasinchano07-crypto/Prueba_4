import { SiteShell, shellMetadata } from "@/components/SiteShell";

export const metadata = shellMetadata("es");
export { viewport } from "@/components/SiteShell";

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="es">{children}</SiteShell>;
}
