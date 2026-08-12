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
  title: "CampusConnect | NIT Hamirpur",
  description:
    "The student platform for NIT Hamirpur. A tech corner for discussions and collab requests, a marketplace, lost & found, exam results and college notices, campus-only.",
};

export const runtime = "edge";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans min-h-screen relative overflow-x-hidden antialiased`}
      >
        <Background />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
