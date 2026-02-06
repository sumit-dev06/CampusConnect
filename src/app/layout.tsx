import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CampusConnect - NITH",
  description: "The Vibrant Marketplace for NIT Hamirpur",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen relative overflow-x-hidden selection:bg-fuchsia-300 selection:text-fuchsia-900`}>
        
        {/* --- 🎨 THE NEW FANCY BACKGROUND --- */}
        <div className="fixed inset-0 -z-10 h-full w-full bg-slate-50">
          {/* Top Right Blob (Purple/Pink) */}
          <div className="absolute top-[-10%] right-[-5%] h-[500px] w-[500px] rounded-full bg-purple-400/40 blur-[100px] animate-pulse"></div>
          {/* Bottom Left Blob (Blue/Cyan) */}
          <div className="absolute bottom-[-10%] left-[-5%] h-[500px] w-[500px] rounded-full bg-blue-400/40 blur-[100px] animate-pulse delay-1000"></div>
          {/* Center Subtle Blob */}
          <div className="absolute top-[40%] left-[40%] h-[300px] w-[300px] rounded-full bg-pink-300/30 blur-[80px]"></div>
        </div>
        
        {children}
      </body>
    </html>
  );
}
