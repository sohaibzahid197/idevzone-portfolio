import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { siteConfig } from "@/lib/site-config";
import { liveAppCount, skills } from "@/lib/data";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

// Brand last, so a search for "idevzone" matches the strongest on-page signal.
const title = `${siteConfig.name} — ${siteConfig.role} | ${siteConfig.brand}`;
const description = `${siteConfig.name} builds iPhone and Android apps, from the first idea to the App Store and Google Play. See ${liveAppCount} live apps and client reviews from Upwork.`;

/**
 * Person + WebSite structured data, built from siteConfig so the machine
 * readable identity can never drift from what the page renders. Serialised
 * with JSON.stringify — never hand-written — and "<" is escaped so a future
 * data edit can not break out of the script tag.
 */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteConfig.url}/#person`,
      name: siteConfig.name,
      alternateName: siteConfig.brand,
      url: siteConfig.url,
      jobTitle: siteConfig.role,
      email: `mailto:${siteConfig.email}`,
      image: `${siteConfig.url}/sohaib-zahid.jpeg`,
      address: {
        "@type": "PostalAddress",
        // siteConfig.location holds the display form, "Faisalabad, Pakistan".
        addressLocality: "Faisalabad",
        addressCountry: "PK",
      },
      sameAs: [siteConfig.social.github, siteConfig.social.linkedin],
      // Technologies only. The 'tools' bucket also carries editors and design
      // apps (VS Code, Postman, Figma), which read as keyword stuffing here.
      knowsAbout: skills
        .filter((skill) => skill.category !== "tools")
        .map((skill) => skill.label),
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.brand,
      // Lets Google show "iDevZone" as the site name and match lowercase searches.
      alternateName: ["idevzone", "idevzone.com"],
      inLanguage: "en",
      author: { "@id": `${siteConfig.url}/#person` },
    },
  ],
};

const structuredDataJson = JSON.stringify(structuredData).replace(/</g, "\\u003c");

export const metadata: Metadata = {
  // Absolute base for every relative URL below (canonical, OG and Twitter
  // images). Without it Next silently falls back to localhost off Vercel.
  metadataBase: new URL(siteConfig.url),
  title,
  description,
  keywords: [siteConfig.name, siteConfig.brand, "Mobile App Developer", "iPhone App Developer", "Android App Developer", "React Native", "Next.js", "AI", "Portfolio"],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.brand,
  // Self-referencing canonical, so preview deploys and www/non-www variants
  // are not indexed as duplicates of production.
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: siteConfig.brand,
    locale: "en_US",
    type: "website",
    // The picture is src/app/opengraph-image.jpg; Next adds it here and to Twitter.
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#08090c",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={hankenGrotesk.variable}>
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-black"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredDataJson }}
        />
        {children}
      </body>
    </html>
  );
}
