import type { Metadata } from "next";
import "@fontsource-variable/inter";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "ResearchMate AI | Understand research, with confidence",
  description:
    "A student-friendly workspace to explore research papers, understand the important ideas, and ask better questions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
