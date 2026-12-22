import { SiteShell, shellMetadata } from "@/components/SiteShell";

export const metadata = shellMetadata("en");
export { viewport } from "@/components/SiteShell";

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
