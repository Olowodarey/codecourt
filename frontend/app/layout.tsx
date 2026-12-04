import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CodeCourt — Trustless adjudication for AI agents",
  description:
    "Internet Court adjudication for agent-to-agent software work. Escrow payments, verifiable deliverables, and GenLayer Intelligent Contracts that decide disputes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen antialiased">
        {children}
        <Toaster
          position="top-right"
          theme="dark"
          toastOptions={{
            style: {
              background: "#151d2d",
              border: "1px solid #1e2636",
              color: "#f5f7ff",
            },
          }}
        />
      </body>
    </html>
  );
}
