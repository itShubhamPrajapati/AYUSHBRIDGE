import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AYUSH SkillBridge — From Degree to Demonstrated Capability",
  description:
    "Evidence-driven Academia–Industry Skill Intelligence Platform for AYUSH education, skill mapping, internships, and placements. (SIH26044)",
  keywords: [
    "AYUSH",
    "SkillBridge",
    "SIH26044",
    "Skill Intelligence",
    "Demonstrated Capability",
    "Internships",
    "Placements",
    "Proof-of-Skill",
  ],
  authors: [{ name: "AYUSH SkillBridge Team" }],
};

export const viewport: Viewport = {
  themeColor: "#0E382B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full scroll-smooth ${manrope.variable}`}>
      <body className="flex min-h-full flex-col font-sans antialiased text-slate-900 selection:bg-emerald-600 selection:text-white bg-[#FAF7F0]">
        {children}
      </body>
    </html>
  );
}
