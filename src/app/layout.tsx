import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Background from "@/components/Background";
import MotionProvider from "@/components/MotionProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nith-campusconnect.pages.dev"),
  title: {
    default: "NIT Hamirpur Results & CampusConnect | NITH CG Calculator",
    template: "%s | CampusConnect NITH"
  },
  description: "Check NIT Hamirpur (NITH) results instantly. Search semester-wise results, calculate CGPA, check rank, and explore the CampusConnect NITH marketplace.",
  keywords: [
    "nit hamirpur results",
    "results nith",
    "nith results",
    "nit hamirpur",
    "nith semester results",
    "nit hamirpur college results",
    "nit hamirpur cgpa calculator",
    "nith rank",
    "campus connect nit hamirpur",
    "tech corner campus connect",
    "result nit hamirpur",
    "campus connect",
    "nith marketplace",
    "nith college notices"
  ],
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  applicationName: "CampusConnect-nith",
  openGraph: {
    title: "CampusConnect | NIT Hamirpur Results & CG Calculator",
    description: "Check NIT Hamirpur (NITH) semester results, college updates, and join the campus marketplace. One place that connects the campus together.",
    url: "https://nith-campusconnect.pages.dev",
    siteName: "CampusConnect-nith",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CampusConnect | NIT Hamirpur Results",
    description: "Check NIT Hamirpur (NITH) semester results, college updates, and join the campus marketplace. One place that connects the campus together.",
  },
  alternates: {
    canonical: "/",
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
  other: {
    "google-site-verification": "YgG_6nzvta97x9p98mn3npLxKA_4Gq34ug36_Dw7v1w",
  },
};

export const runtime = "edge";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "CampusConnect-nith",
              alternateName: "CampusConnect",
              url: "https://nith-campusconnect.pages.dev",
              description:
                "Check NIT Hamirpur (NITH) semester results, college updates, and join the campus marketplace. One place that connects the campus together.",
            }),
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans min-h-screen relative overflow-x-hidden antialiased`}
      >
        <Background />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
