import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin"], axes: ["wdth"] });

export async function generateMetadata(): Promise<Metadata> {
  const { profile, settings } = await getContent();
  const title = settings.siteTitle || `${profile.name} — ${profile.roles[0] ?? "Portfolio"}`;
  const description = settings.siteDescription || profile.tagline;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s · ${profile.name}` },
    description,
    openGraph: { title, description, type: "website", siteName: profile.name },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#9ccbd3",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getContent();
  return (
    <html
      lang="en"
      data-accent={settings.accent}
      data-scroll-behavior="smooth"
      className={anek.variable}
    >
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
