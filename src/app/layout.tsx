import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Background from "@/components/Background";
import StoneStormNotice from "@/components/StoneStormNotice";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nith-campusconnect.pages.dev"),
  title: {
    default: "NIT Hamirpur Results & CampusConnect | NITH CG Calculator",
    template: "%s | CampusConnect NITH"
  },
  description:
    "Check NIT Hamirpur (NITH) results by roll number, calculate your CGPA, explore student clubs, and join the campus marketplace. Built by students.",
  keywords: [
    "nit hamirpur",
    "nith",
    "CampusConnect NITH",
    "Campus Connect NIT Hamirpur",
    "NITH Campus Connect",
    "CampusConnect app",
    "nit hamirpur portal",
    "result nit hamirpur",
    "nith results",
    "nith result",
    "nit hamirpur results",
    "how to see results of nit hamirpur",
    "college result nit hamirpur",
    "calculate your cg nit hamirpur",
    "NIT Hamirpur grading system",
    "NITH academic notices",
    "NITH latest announcements",
    "NIT Hamirpur class timetable",
    "NIT Hamirpur academic calendar",
    "NIT Hamirpur syllabus",
    "best nits",
    "nit hamirpur ranking",
    "campus placement nit hamirpur",
    "nit hamirpur fees"
  ],
  applicationName: "CampusConnect-nith",
  authors: [{ name: "CampusConnect Team", url: "https://nith-campusconnect.pages.dev" }],
  publisher: "CampusConnect",
  openGraph: {
    title: "CampusConnect | NIT Hamirpur Results & CG Calculator",
    description: "Check NIT Hamirpur (NITH) results, explore student clubs, and join the campus marketplace. One place that connects the campus together.",
    url: "https://nith-campusconnect.pages.dev",
    siteName: "CampusConnect-nith",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://nith-campusconnect.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "CampusConnect NIT Hamirpur",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CampusConnect | NIT Hamirpur Results",
    description: "Check NIT Hamirpur (NITH) results, explore student clubs, and join the campus marketplace. One place that connects the campus together.",
    images: ["https://nith-campusconnect.pages.dev/og-image.png"],
  },
  alternates: {
    canonical: "https://nith-campusconnect.pages.dev",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
    },
  },
  other: {
    "google-site-verification": "YgG_6nzvta97x9p98mn3npLxKA_4Gq34ug36_Dw7v1w",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "CampusConnect-nith",
                alternateName: "CampusConnect",
                url: "https://nith-campusconnect.pages.dev",
                description:
                  "Check NIT Hamirpur (NITH) results, college updates, and join the campus marketplace. One place that connects the campus together.",
              },
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "@id": "https://nith-campusconnect.pages.dev/#organization",
                name: "CampusConnect NIT Hamirpur",
                alternateName: ["CampusConnect NITH", "NITH Campus Connect"],
                url: "https://nith-campusconnect.pages.dev",
                logo: "https://nith-campusconnect.pages.dev/og-image.png",
                email: "contact@campusconnect.in",
                sameAs: ["https://nith.ac.in", "https://results.nith.ac.in"],
              },
            ]),
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans min-h-screen relative overflow-x-hidden antialiased`}
      >
        <Background />
        <StoneStormNotice />
        {children}

        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-RHYY3WLEE2"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-RHYY3WLEE2');
          `}
        </Script>
      </body>
    </html>
  );
}
