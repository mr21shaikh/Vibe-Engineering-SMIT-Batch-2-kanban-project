import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Cadence | Kanban Project Board",
  description: "Streamlined Kanban workspace for agile delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased bg-[#F4F6FB] text-slate-900 dark:bg-[#090E1A] dark:text-slate-100 transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
