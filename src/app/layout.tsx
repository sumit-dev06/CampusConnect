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
    default: "CampusConnect | NIT Hamirpur Results, CG Calculator & Rank Predictor",
    template: "%s | CampusConnect"
  },
  description: "Check NIT Hamirpur (NITH) semester results, college updates, and join the campus marketplace. One place that connects the campus together.",
  keywords: [
    "NITH results", 
    "NIT Hamirpur results", 
    "NITH CG calculator", 
    "NIT Hamirpur", 
    "campusconnect", 
    "campus connect nit hamirpur",
    "NITH marketplace",
    "NITH college notices"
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
